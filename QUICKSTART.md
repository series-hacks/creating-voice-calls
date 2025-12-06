# Quick Start Guide

Get up and running with Twilio voice calls in 5 minutes!

**Remember:** You need a Twilio account, but the people you're connecting (like your mom and brother) just need regular phone numbers - no Twilio account needed!

## Step 1: Install

```bash
npm install
```

## Step 2: Get Twilio Credentials (YOU need this, not your users!)

1. Go to [Twilio Console](https://console.twilio.com)
2. Sign up for a free account (if you don't have one)
3. Copy your **Account SID** and **Auth Token**
4. Get a phone number (or use trial number) - **This is YOUR number that will call your mom/brother**

**Note:** Your mom and brother don't need Twilio accounts - they just need their regular phone numbers!

## Step 3: Configure

Create a `.env` file:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

## Step 4: Use It!

### From Command Line

```bash
# Connect two users
npm run cli connect +1234567890 +0987654321

# Make a single call
npm run cli call +1234567890
```

### From Your Code

```javascript
import { connectTwoUsers } from './index.js';

// Connect your mom and brother (they just need regular phone numbers!)
const result = await connectTwoUsers({
  fromNumber: process.env.TWILIO_PHONE_NUMBER,  // YOUR Twilio number
  user1Number: '+15551234567',                  // Your mom's regular phone
  user2Number: '+15559876543',                  // Your brother's regular phone
});

console.log('Conference:', result.conferenceName);
// Both will receive a call from your Twilio number and be connected!
```

### From Another Project

```javascript
// In your other project
import { connectTwoUsers } from 'twilio-voice-calls';

// That's it! No server needed for basic usage.
const result = await connectTwoUsers({
  fromNumber: '+1234567890',
  user1Number: '+1111111111',
  user2Number: '+2222222222'
});
```

## That's It! 🎉

The `connectTwoUsers` function works without any server setup - it uses inline TwiML. Just set your credentials and start making calls!

## Need Help?

- Check the full [README.md](./README.md) for detailed documentation
- See [examples/](./examples/) for more usage examples
- Twilio docs: https://www.twilio.com/docs

