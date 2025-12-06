# Twilio Voice Calls Package

A reusable, adaptable package for making voice calls between two users using Twilio. This package can be easily integrated into any Node.js project.

## Features

- ✅ Make voice calls between two users
- ✅ Conference call support (connect two users directly)
- ✅ Call status tracking
- ✅ Hang up calls programmatically
- ✅ Easy integration with other projects
- ✅ TwiML server included for handling call instructions

## Installation

```bash
npm install
```

## How It Works

**Important:** You (the developer) need a Twilio account and phone number, but the people you're connecting don't!

- ✅ **You need:** A Twilio account with a phone number (this is used to make the calls)
- ✅ **Your mom/brother/friends need:** Just their regular phone numbers (no Twilio account needed!)

When you call `connectTwoUsers()`, Twilio will:
1. Call your mom's phone number (using your Twilio number as caller ID)
2. Call your brother's phone number (using your Twilio number as caller ID)
3. Connect both calls into a conference room so they can talk to each other

Both people will see your Twilio phone number calling them, and when they answer, they'll be connected to each other!

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Get Twilio Credentials (YOU need this, not your users!):**
   - Sign up at [Twilio](https://www.twilio.com) - **You sign up, not your mom/brother**
   - Get your Account SID and Auth Token from the [Twilio Console](https://console.twilio.com)
   - Get a Twilio phone number (or use a trial number) - **This is YOUR number that will call them**

3. **Configure Environment Variables:**
   - Copy `env.example` to `.env`
   - Fill in your Twilio credentials:
   ```env
   TWILIO_ACCOUNT_SID=your_account_sid
   TWILIO_AUTH_TOKEN=your_auth_token
   TWILIO_PHONE_NUMBER=+1234567890  # YOUR Twilio number (will show as caller ID)
   ```

4. **Use it!** Connect any two regular phone numbers:
   ```javascript
   await connectTwoUsers({
     fromNumber: '+1234567890',      // YOUR Twilio number
     user1Number: '+1111111111',      // Your mom's regular phone number
     user2Number: '+2222222222',      // Your brother's regular phone number
   });
   ```

## Setup

### Basic Setup (No Server Required)

The `connectTwoUsers` function uses inline TwiML, so **no server is required** for basic usage. Just set your Twilio credentials in `.env` and you're ready to go!

### Advanced Setup (With TwiML Server)

If you want to use custom TwiML endpoints or the `makeCall` function with custom TwiML:

1. **Set up Public URL (for TwiML endpoints)**
   - For local development, use [ngrok](https://ngrok.com/):
     ```bash
     ngrok http 3000
     ```
   - Update `BASE_URL` in `.env` with your ngrok URL
   - For production, use your actual server URL

2. **Start the TwiML server:**
   ```bash
   npm run server
   ```

## Usage

### Basic Usage

```javascript
import { makeCall, connectTwoUsers } from './index.js';

// Make a simple call
const result = await makeCall({
  fromNumber: '+1234567890',  // Your Twilio number
  toNumber: '+0987654321',    // Recipient's number
});

// Connect two users
const connection = await connectTwoUsers({
  fromNumber: '+1234567890',  // Your Twilio number
  user1Number: '+1111111111', // First user
  user2Number: '+2222222222', // Second user
});
```

### Using in Another Repository

This package is designed to be easily integrated into other projects. Here are three ways:

#### Option 1: Install as Local Package

```bash
# In your other project
npm install ../creating-voice-calls
```

Then use it:
```javascript
import { connectTwoUsers } from 'twilio-voice-calls';
```

#### Option 2: Use npm link

```bash
# In this repository
npm link

# In your other project
npm link twilio-voice-calls
```

#### Option 3: Copy the index.js file

Simply copy `index.js` to your project and import it. Make sure to also install the dependencies (`twilio` and `dotenv`).

### Example Integration

```javascript
// In your other project
import { connectTwoUsers } from 'twilio-voice-calls';

// Your API endpoint
app.post('/api/call', async (req, res) => {
  const { user1, user2 } = req.body;
  
  try {
    const result = await connectTwoUsers({
      fromNumber: process.env.TWILIO_PHONE_NUMBER,
      user1Number: user1,
      user2Number: user2,
    });
    
    res.json({ success: true, callId: result.conferenceName });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## API Reference

### `makeCall(options)`

Make a voice call to a single user.

**Parameters:**
- `fromNumber` (string, required): Your Twilio phone number
- `toNumber` (string, required): Recipient's phone number
- `callerNumber` (string, optional): Caller's phone number for display
- `statusCallback` (string, optional): URL to receive call status updates
- `statusCallbackMethod` (string, optional): HTTP method for callback (default: 'POST')
- `twimlOptions` (object, optional): Additional TwiML options

**Returns:** Promise resolving to call information object

### `connectTwoUsers(options)`

Connect two users in a conference call.

**Parameters:**
- `fromNumber` (string, required): Your Twilio phone number
- `user1Number` (string, required): First user's phone number
- `user2Number` (string, required): Second user's phone number
- `statusCallback` (string, optional): URL to receive call status updates
- `statusCallbackMethod` (string, optional): HTTP method for callback

**Returns:** Promise resolving to connection information with conference name and call SIDs

### `getCallStatus(callSid)`

Get the current status of a call.

**Parameters:**
- `callSid` (string, required): Twilio Call SID

**Returns:** Promise resolving to call status information

### `hangUpCall(callSid)`

Hang up an active call.

**Parameters:**
- `callSid` (string, required): Twilio Call SID

**Returns:** Promise resolving to updated call information

## Running the TwiML Server

The package includes a TwiML server for handling call instructions. Start it with:

```bash
node twiml-server.js
```

Or add to your package.json scripts:

```json
{
  "scripts": {
    "server": "node twiml-server.js"
  }
}
```

## Examples

See the `examples/` directory for more usage examples:
- `basic-usage.js` - Basic call examples
- `integration-example.js` - How to integrate in another project

## Requirements

- Node.js 14+ (ES modules support)
- Twilio account with phone number
- Public URL for TwiML endpoints (use ngrok for local development)

## Security Notes

- Never commit your `.env` file
- Keep your Auth Token secret
- Use environment variables for all sensitive data
- In production, use HTTPS for your TwiML endpoints

## Troubleshooting

### "Failed to initiate call" error
- Verify your Twilio credentials are correct
- Ensure your Twilio phone number is verified
- Check that recipient numbers are in E.164 format (+1234567890)

### TwiML endpoint not reachable
- Make sure your BASE_URL is publicly accessible
- For local development, use ngrok
- Verify the TwiML server is running

### Call connects but no audio
- Check your TwiML endpoints are returning valid XML
- Verify conference settings if using `connectTwoUsers`
- Check Twilio logs in the console

## License

MIT

## Support

For Twilio-specific issues, check the [Twilio Documentation](https://www.twilio.com/docs).

