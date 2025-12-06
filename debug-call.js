#!/usr/bin/env node

/**
 * Debug script to check conference status and call details
 */

import { getCallStatus } from './index.js';
import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

async function debugCalls() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const client = twilio(accountSid, authToken);

  // Get recent calls
  console.log('📞 Fetching recent calls...\n');
  
  try {
    const calls = await client.calls.list({ limit: 5 });
    
    if (calls.length === 0) {
      console.log('No recent calls found.');
      return;
    }

    console.log(`Found ${calls.length} recent call(s):\n`);
    
    for (const call of calls) {
      console.log('─'.repeat(60));
      console.log(`Call SID: ${call.sid}`);
      console.log(`From: ${call.from}`);
      console.log(`To: ${call.to}`);
      console.log(`Status: ${call.status}`);
      console.log(`Duration: ${call.duration || 'N/A'} seconds`);
      console.log(`Start Time: ${call.startTime}`);
      console.log(`End Time: ${call.endTime || 'N/A'}`);
      
      // Get more details
      const fullCall = await client.calls(call.sid).fetch();
      console.log(`Direction: ${fullCall.direction}`);
      console.log(`Price: ${fullCall.price || 'N/A'}`);
      
      // Check if this call was part of a conference
      if (fullCall.parentCallSid) {
        console.log(`Parent Call SID: ${fullCall.parentCallSid}`);
      }
      
      console.log('');
    }

    // Check for conferences
    console.log('\n🔍 Checking for active conferences...\n');
    const conferences = await client.conferences.list({ status: 'in-progress', limit: 5 });
    
    if (conferences.length === 0) {
      console.log('No active conferences found.');
    } else {
      console.log(`Found ${conferences.length} active conference(s):\n`);
      
      for (const conference of conferences) {
        console.log('─'.repeat(60));
        console.log(`Conference SID: ${conference.sid}`);
        console.log(`Friendly Name: ${conference.friendlyName}`);
        console.log(`Status: ${conference.status}`);
        console.log(`Date Created: ${conference.dateCreated}`);
        
        // Get participants
        const participants = await client.conferences(conference.sid).participants.list();
        console.log(`Participants: ${participants.length}`);
        
        for (const participant of participants) {
          console.log(`  - ${participant.callSidTo}: ${participant.status} (muted: ${participant.muted})`);
        }
        console.log('');
      }
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

debugCalls();

