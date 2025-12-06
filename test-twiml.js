#!/usr/bin/env node

/**
 * Test script to see what TwiML is being generated
 */

import twilio from 'twilio';

const VoiceResponse = twilio.twiml.VoiceResponse;

const conferenceName = 'test-conf-123';

const response = new VoiceResponse();
response.say({
  voice: 'alice',
  language: 'en-US'
}, 'Connecting you now.');

const dial = response.dial();
dial.conference({
  name: conferenceName,
  muted: false,
  beep: true,
  startConferenceOnEnter: false,
  endConferenceOnExit: false,
  waitUrl: 'http://com.twilio.music.classical.s3.amazonaws.com/Mellotronica-MT-40.mp3',
  waitMethod: 'GET',
  maxParticipants: 2
});

console.log('Generated TwiML:');
console.log('─'.repeat(60));
console.log(response.toString());
console.log('─'.repeat(60));

