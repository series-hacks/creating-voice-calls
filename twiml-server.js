import express from 'express';
import twilio from 'twilio';

const app = express();
const VoiceResponse = twilio.twiml.VoiceResponse;

// Middleware to parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

/**
 * TwiML endpoint for conference calls
 * This connects users to a conference room
 */
app.get('/twiml/conference', (req, res) => {
  const response = new VoiceResponse();
  const conferenceName = req.query.name || 'default-conference';
  const muted = req.query.muted === 'true';

  const dial = response.dial();
  dial.conference({
    name: conferenceName,
    muted: muted,
    beep: false,
    startConferenceOnEnter: true,
    endConferenceOnExit: false
  });

  res.type('text/xml');
  res.send(response.toString());
});

/**
 * TwiML endpoint for simple say/dial
 */
app.get('/twiml/say', (req, res) => {
  const response = new VoiceResponse();
  const message = req.query.message || 'Hello, this is a call from Twilio.';
  
  response.say({
    voice: 'alice',
    language: 'en-US'
  }, message);

  // If you want to dial another number after the message:
  // const dial = response.dial();
  // dial.number('+1234567890');

  res.type('text/xml');
  res.send(response.toString());
});

/**
 * TwiML endpoint for connecting two users directly
 * This endpoint can be customized based on your needs
 */
app.post('/twiml/connect', (req, res) => {
  const response = new VoiceResponse();
  const toNumber = req.body.To || req.query.To;

  if (toNumber) {
    const dial = response.dial({
      callerId: req.body.From || req.query.From
    });
    dial.number(toNumber);
  } else {
    response.say('Sorry, the number you are trying to reach is not available.');
  }

  res.type('text/xml');
  res.send(response.toString());
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`TwiML server running on port ${PORT}`);
  console.log(`Make sure to set BASE_URL=http://your-public-url:${PORT} in your .env file`);
  console.log(`For local development, use ngrok: ngrok http ${PORT}`);
});

export default app;

