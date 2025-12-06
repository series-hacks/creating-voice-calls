/**
 * Example: How to use this package in another repository
 * 
 * Step 1: Install the package (if published to npm) or link it locally:
 *   npm install ../creating-voice-calls
 *   OR
 *   npm link ../creating-voice-calls
 * 
 * Step 2: Import and use in your code
 */

// Option 1: Import specific functions
import { makeCall, connectTwoUsers } from 'twilio-voice-calls';

// Option 2: Import default export
// import twilioVoiceCalls from 'twilio-voice-calls';

/**
 * Example: Make a call from your application
 */
export async function initiateUserCall(callerPhone, recipientPhone) {
  try {
    const result = await makeCall({
      fromNumber: process.env.TWILIO_PHONE_NUMBER,
      toNumber: recipientPhone,
      callerNumber: callerPhone,
      statusCallback: `${process.env.APP_URL}/webhooks/call-status`
    });

    return {
      success: true,
      callId: result.callSid,
      message: 'Call initiated successfully'
    };
  } catch (error) {
    console.error('Call failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Example: Connect two users from your application
 * 
 * Note: user1Phone and user2Phone are just regular phone numbers.
 * The users don't need Twilio accounts - they just need their regular phones!
 */
export async function connectUsers(user1Phone, user2Phone) {
  try {
    const result = await connectTwoUsers({
      fromNumber: process.env.TWILIO_PHONE_NUMBER, // YOUR Twilio number
      user1Number: user1Phone, // Regular phone number (e.g., your mom's number)
      user2Number: user2Phone, // Regular phone number (e.g., your brother's number)
      statusCallback: `${process.env.APP_URL}/webhooks/call-status`
    });

    return {
      success: true,
      conferenceId: result.conferenceName,
      calls: result.calls,
      message: 'Users connected successfully - both will receive a call from your Twilio number'
    };
  } catch (error) {
    console.error('Connection failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Example usage in an Express route
/*
import express from 'express';
import { connectUsers } from './integration-example.js';

const app = express();
app.use(express.json());

app.post('/api/call/connect', async (req, res) => {
  const { user1, user2 } = req.body;
  
  try {
    const result = await connectUsers(user1, user2);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
*/

