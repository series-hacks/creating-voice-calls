import { makeCall, connectTwoUsers, getCallStatus } from '../index.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Example 1: Simple call to a single user
 */
async function exampleSimpleCall() {
  try {
    console.log('Making a simple call...');
    
    const result = await makeCall({
      fromNumber: process.env.TWILIO_PHONE_NUMBER, // Your Twilio phone number
      toNumber: '+1234567890', // Recipient's phone number
      statusCallback: 'https://your-server.com/call-status', // Optional: webhook URL
    });

    console.log('Call initiated successfully!');
    console.log('Call SID:', result.callSid);
    console.log('Status:', result.status);
    
    // Check call status after a few seconds
    setTimeout(async () => {
      const status = await getCallStatus(result.callSid);
      console.log('Current call status:', status);
    }, 5000);
  } catch (error) {
    console.error('Error making call:', error.message);
  }
}

/**
 * Example 2: Connect two users in a conference call
 * 
 * IMPORTANT: The two users (user1Number and user2Number) just need regular phone numbers!
 * They don't need Twilio accounts. Only YOU need a Twilio account and phone number.
 * 
 * Example: Connect your mom and brother
 */
async function exampleConnectTwoUsers() {
  try {
    console.log('Connecting two users...');
    console.log('Note: These users just need regular phone numbers, no Twilio account needed!');
    
    const result = await connectTwoUsers({
      fromNumber: process.env.TWILIO_PHONE_NUMBER, // YOUR Twilio phone number (used to call them)
      user1Number: '+1234567890', // First user's REGULAR phone number (e.g., your mom's number)
      user2Number: '+0987654321', // Second user's REGULAR phone number (e.g., your brother's number)
      statusCallback: 'https://your-server.com/call-status', // Optional: webhook URL
    });

    console.log('Users connected successfully!');
    console.log('Both users will receive a call from your Twilio number');
    console.log('When they answer, they will be connected to each other!');
    console.log('Conference name:', result.conferenceName);
    console.log('User 1 call SID:', result.calls.user1.callSid);
    console.log('User 2 call SID:', result.calls.user2.callSid);
  } catch (error) {
    console.error('Error connecting users:', error.message);
  }
}

// Run examples (uncomment the one you want to test)
// exampleSimpleCall();
// exampleConnectTwoUsers();

