# How to Verify Phone Numbers in Twilio (Trial Accounts)

## The Issue

You're using a Twilio **trial account**, which can only call **verified phone numbers**. 

The number `+19297283369` needs to be verified before you can call it.

## Solution: Verify the Number

### Option 1: Verify via Twilio Console (Recommended)

1. Go to [Twilio Console](https://console.twilio.com)
2. Click on **Phone Numbers** → **Verified Caller IDs** (or go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified)
3. Click **Add a new Caller ID**
4. Enter the phone number: `+19297283369`
5. Click **Verify**
6. Twilio will call or text the number with a verification code
7. Enter the code to verify

### Option 2: Use Twilio API to Verify

You can also verify programmatically, but the easiest way is through the console.

## After Verification

Once verified, run the test again:

```bash
node test-call.js
```

## Alternative: Upgrade Your Account

If you upgrade your Twilio account (add payment method), you can call any phone number without verification.

## Current Status

✅ `+17186030712` - Can be called (or already verified)
❌ `+19297283369` - Needs verification

