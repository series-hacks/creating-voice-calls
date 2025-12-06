#!/usr/bin/env node

/**
 * Test script to connect two specific phone numbers
 */

import { connectTwoUsers } from './index.js';
import dotenv from 'dotenv';

dotenv.config();

async function testCall() {
  // The two phone numbers to connect
  const user1Number = '+17186030712';
  const user2Number = '+19297283369';

  // Check if Twilio credentials are set
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!fromNumber || !accountSid || !authToken) {
    console.error('❌ Error: Missing Twilio credentials!');
    console.error('');
    console.error('Please create a .env file with:');
    console.error('  TWILIO_ACCOUNT_SID=your_account_sid');
    console.error('  TWILIO_AUTH_TOKEN=your_auth_token');
    console.error('  TWILIO_PHONE_NUMBER=your_twilio_phone_number');
    console.error('');
    console.error('Get these from: https://console.twilio.com');
    process.exit(1);
  }

  console.log('📞 Testing voice call connection...');
  console.log('');
  console.log('Connecting:');
  console.log(`  User 1: ${user1Number}`);
  console.log(`  User 2: ${user2Number}`);
  console.log(`  From: ${fromNumber} (your Twilio number)`);
  console.log('');
  console.log('⏳ Initiating calls...');

  try {
    const result = await connectTwoUsers({
      fromNumber: fromNumber,
      user1Number: user1Number,
      user2Number: user2Number
    });

    console.log('');
    console.log('✅ SUCCESS! Calls initiated!');
    console.log('');
    console.log('📊 Call Details:');
    console.log(`  Conference Name: ${result.conferenceName}`);
    console.log(`  User 1 Call SID: ${result.calls.user1.callSid}`);
    console.log(`  User 1 Status: ${result.calls.user1.status}`);
    console.log(`  User 2 Call SID: ${result.calls.user2.callSid}`);
    console.log(`  User 2 Status: ${result.calls.user2.status}`);
    console.log('');
    console.log('📱 Both users should receive a call from your Twilio number now!');
    console.log('   When they answer, they will be connected to each other.');
    console.log('');
    console.log('💡 To check call status, use:');
    console.log(`   node -e "import('./index.js').then(m => m.getCallStatus('${result.calls.user1.callSid}')).then(console.log))"`);

  } catch (error) {
    console.error('');
    console.error('❌ ERROR:', error.message);
    console.error('');
    console.error('Common issues:');
    console.error('  - Check that your Twilio credentials are correct');
    console.error('  - Verify your Twilio phone number is correct');
    console.error('  - Make sure phone numbers are in E.164 format (+1234567890)');
    console.error('  - Check your Twilio account has sufficient balance');
    console.error('  - Verify the phone numbers are valid');
    process.exit(1);
  }
}

testCall();

