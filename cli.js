#!/usr/bin/env node

/**
 * CLI tool for making voice calls
 * Usage: node cli.js connect <user1> <user2>
 *        node cli.js call <toNumber>
 */

import { makeCall, connectTwoUsers } from './index.js';
import dotenv from 'dotenv';

dotenv.config();

const command = process.argv[2];
const args = process.argv.slice(3);

async function main() {
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!fromNumber) {
    console.error('Error: TWILIO_PHONE_NUMBER not set in environment variables');
    process.exit(1);
  }

  try {
    switch (command) {
      case 'connect':
        if (args.length < 2) {
          console.error('Usage: node cli.js connect <user1> <user2>');
          process.exit(1);
        }
        console.log(`Connecting ${args[0]} to ${args[1]}...`);
        const result = await connectTwoUsers({
          fromNumber,
          user1Number: args[0],
          user2Number: args[1]
        });
        console.log('✅ Success!');
        console.log('Conference:', result.conferenceName);
        console.log('User 1 Call SID:', result.calls.user1.callSid);
        console.log('User 2 Call SID:', result.calls.user2.callSid);
        break;

      case 'call':
        if (args.length < 1) {
          console.error('Usage: node cli.js call <toNumber>');
          process.exit(1);
        }
        console.log(`Calling ${args[0]}...`);
        const callResult = await makeCall({
          fromNumber,
          toNumber: args[0]
        });
        console.log('✅ Success!');
        console.log('Call SID:', callResult.callSid);
        console.log('Status:', callResult.status);
        break;

      default:
        console.log('Twilio Voice Calls CLI');
        console.log('');
        console.log('Usage:');
        console.log('  node cli.js connect <user1> <user2>  - Connect two users');
        console.log('  node cli.js call <toNumber>          - Make a call');
        console.log('');
        console.log('Examples:');
        console.log('  node cli.js connect +1234567890 +0987654321');
        console.log('  node cli.js call +1234567890');
        break;
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

main();

