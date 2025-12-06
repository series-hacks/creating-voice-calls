import twilio from 'twilio';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const VoiceResponse = twilio.twiml.VoiceResponse;

/**
 * Initialize Twilio client with credentials
 * @returns {twilio.Twilio} Twilio client instance
 */
function getTwilioClient() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    throw new Error('TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be set in environment variables');
  }

  return twilio(accountSid, authToken);
}

/**
 * Make a voice call between two users
 * @param {Object} options - Call configuration options
 * @param {string} options.fromNumber - Twilio phone number to call from (must be verified in Twilio)
 * @param {string} options.toNumber - Phone number to call (recipient)
 * @param {string} options.callerNumber - Phone number of the caller (optional, for display purposes)
 * @param {string} [options.statusCallback] - URL to receive call status updates
 * @param {string} [options.statusCallbackMethod] - HTTP method for status callback (default: 'POST')
 * @param {Object} [options.twimlOptions] - Additional TwiML options for the call
 * @returns {Promise<twilio.api.v2010.account.call.CallInstance>} Call instance
 */
export async function makeCall(options) {
  const {
    fromNumber,
    toNumber,
    callerNumber,
    statusCallback,
    statusCallbackMethod = 'POST',
    twimlOptions = {}
  } = options;

  if (!fromNumber || !toNumber) {
    throw new Error('fromNumber and toNumber are required');
  }

  const client = getTwilioClient();

  // Generate TwiML to connect the call
  // This creates a simple call that connects the two parties
  const twimlUrl = process.env.TWIML_URL || generateTwiMLUrl(callerNumber, twimlOptions);

  try {
    const call = await client.calls.create({
      to: toNumber,
      from: fromNumber,
      url: twimlUrl,
      statusCallback: statusCallback,
      statusCallbackMethod: statusCallbackMethod,
      ...twimlOptions
    });

    return {
      success: true,
      callSid: call.sid,
      status: call.status,
      from: call.from,
      to: call.to,
      dateCreated: call.dateCreated,
      call: call
    };
  } catch (error) {
    throw new Error(`Failed to initiate call: ${error.message}`);
  }
}

/**
 * Make a call that connects two users directly (conference call)
 * 
 * IMPORTANT: The two users don't need Twilio accounts! They just need regular phone numbers.
 * You (the developer) need a Twilio account and phone number to make the calls.
 * 
 * How it works:
 * - Twilio calls user1's regular phone number (using your Twilio number as caller ID)
 * - Twilio calls user2's regular phone number (using your Twilio number as caller ID)
 * - Both calls are connected to the same conference room so they can talk
 * 
 * @param {Object} options - Call configuration options
 * @param {string} options.fromNumber - YOUR Twilio phone number (used to make the calls)
 * @param {string} options.user1Number - First user's REGULAR phone number (e.g., your mom's number)
 * @param {string} options.user2Number - Second user's REGULAR phone number (e.g., your brother's number)
 * @param {string} [options.statusCallback] - URL to receive call status updates
 * @param {string} [options.statusCallbackMethod] - HTTP method for status callback
 * @returns {Promise<Object>} Object containing both call instances
 * 
 * @example
 * // Connect your mom and brother (they just need regular phone numbers!)
 * await connectTwoUsers({
 *   fromNumber: '+1234567890',      // YOUR Twilio number
 *   user1Number: '+1111111111',      // Your mom's regular phone
 *   user2Number: '+2222222222',      // Your brother's regular phone
 * });
 */
export async function connectTwoUsers(options) {
  const {
    fromNumber,
    user1Number,
    user2Number,
    statusCallback,
    statusCallbackMethod = 'POST'
  } = options;

  if (!fromNumber || !user1Number || !user2Number) {
    throw new Error('fromNumber, user1Number, and user2Number are required');
  }

  const client = getTwilioClient();

  // Create a unique conference room name
  const conferenceName = `conf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  // Generate TwiML inline for conference calls
  // Simplified approach: go straight to conference
  // Key settings:
  // - startConferenceOnEnter: true = start immediately when first person joins (they'll hear music until second joins)
  // - endConferenceOnExit: false = conference continues if one person leaves
  // - beep: true = plays beep when someone joins (so users know when other person connects)
  const generateConferenceTwiML = (conferenceName) => {
    const response = new VoiceResponse();
    
    // Go directly to conference - no Say verb to avoid delays
    const dial = response.dial();
    dial.conference({
      name: conferenceName,
      muted: false,
      beep: true, // Play beep when someone joins - important so users know when other person connects
      startConferenceOnEnter: true, // Start conference when first person enters
      endConferenceOnExit: false, // Keep conference alive if one person leaves
      waitUrl: 'http://com.twilio.music.classical.s3.amazonaws.com/Mellotronica-MT-40.mp3', // Play music while waiting for other participant
      waitMethod: 'GET'
    });
    return response.toString();
  };

  const conferenceTwiML = generateConferenceTwiML(conferenceName);

  try {
    // Call user1
    const call1 = await client.calls.create({
      to: user1Number,
      from: fromNumber,
      twiml: conferenceTwiML, // Use inline TwiML instead of URL
      statusCallback: statusCallback,
      statusCallbackMethod: statusCallbackMethod
    });

    // Call user2
    const call2 = await client.calls.create({
      to: user2Number,
      from: fromNumber,
      twiml: conferenceTwiML, // Use inline TwiML instead of URL
      statusCallback: statusCallback,
      statusCallbackMethod: statusCallbackMethod
    });

    return {
      success: true,
      conferenceName,
      calls: {
        user1: {
          callSid: call1.sid,
          status: call1.status,
          phoneNumber: user1Number
        },
        user2: {
          callSid: call2.sid,
          status: call2.status,
          phoneNumber: user2Number
        }
      }
    };
  } catch (error) {
    throw new Error(`Failed to connect users: ${error.message}`);
  }
}

/**
 * Generate a simple TwiML URL for basic calls
 * For production, you should host your own TwiML endpoint
 */
function generateTwiMLUrl(callerNumber, options = {}) {
  // This is a placeholder - in production, you should host your own TwiML endpoint
  // For now, we'll use a simple say instruction
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/twiml/say?message=${encodeURIComponent(options.message || 'Connecting your call...')}`;
}

/**
 * Get call status by Call SID
 * @param {string} callSid - Twilio Call SID
 * @returns {Promise<twilio.api.v2010.account.call.CallInstance>} Call instance with current status
 */
export async function getCallStatus(callSid) {
  if (!callSid) {
    throw new Error('callSid is required');
  }

  const client = getTwilioClient();

  try {
    const call = await client.calls(callSid).fetch();
    return {
      callSid: call.sid,
      status: call.status,
      from: call.from,
      to: call.to,
      duration: call.duration,
      startTime: call.startTime,
      endTime: call.endTime
    };
  } catch (error) {
    throw new Error(`Failed to get call status: ${error.message}`);
  }
}

/**
 * Hang up an active call
 * @param {string} callSid - Twilio Call SID
 * @returns {Promise<twilio.api.v2010.account.call.CallInstance>} Updated call instance
 */
export async function hangUpCall(callSid) {
  if (!callSid) {
    throw new Error('callSid is required');
  }

  const client = getTwilioClient();

  try {
    const call = await client.calls(callSid).update({ status: 'completed' });
    return {
      success: true,
      callSid: call.sid,
      status: call.status
    };
  } catch (error) {
    throw new Error(`Failed to hang up call: ${error.message}`);
  }
}

// Export default for convenience
export default {
  makeCall,
  connectTwoUsers,
  getCallStatus,
  hangUpCall
};

