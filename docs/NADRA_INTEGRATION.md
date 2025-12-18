# NADRA Pak Identity API Integration Guide

## Phase 8: NADRA Verification Implementation

### Overview
This document describes the integration with NADRA's Pak Identity API for CNIC verification.

### Implementation Details

#### Cloud Function: `verifyCNIC`
- Location: `functions/src/verification/nadraVerification.ts`
- Type: Callable Cloud Function
- Purpose: Verifies CNIC through NADRA API

#### Current Status
- ✅ Cloud Function structure created
- ✅ Input validation implemented
- ✅ Duplicate CNIC check implemented
- ⏳ Actual NADRA API integration (placeholder)

### NADRA API Integration Steps

1. **Get API Credentials**
   - Register with NADRA for Pak Identity API access
   - Obtain API key and endpoint URL
   - Store in Firebase environment variables:
     - `NADRA_API_URL`
     - `NADRA_API_KEY`

2. **Update Cloud Function**
   - Replace placeholder API call with actual HTTPS request
   - Handle NADRA API response format
   - Implement error handling for API failures

3. **API Request Format** (Example)
   ```json
   {
     "cnic": "1234512345671",
     "name": "John Doe"
   }
   ```

4. **API Response Format** (Expected)
   ```json
   {
     "success": true,
     "verified": true,
     "data": {
       "name": "John Doe",
       "cnic": "12345-1234567-1",
       "dob": "1990-01-01",
       "address": "Address from NADRA"
     }
   }
   ```

### Security Considerations

1. **CNIC Storage**
   - CNIC numbers are stored in Firestore
   - Only verification status is used in application logic
   - CNIC data is encrypted at rest (Firestore encryption)

2. **Duplicate Prevention**
   - System checks if CNIC is already verified for another account
   - Prevents multiple accounts with same CNIC

3. **Rate Limiting**
   - NADRA API may have rate limits
   - Implement retry logic with exponential backoff
   - Queue verification requests if needed

### Testing

1. **Test with Valid CNIC**
   - Use test CNIC provided by NADRA
   - Verify successful verification flow

2. **Test with Invalid CNIC**
   - Verify error handling
   - Check rejection flow

3. **Test Duplicate CNIC**
   - Verify duplicate detection
   - Check rejection message

### Environment Variables

Add to Firebase Functions environment:
```bash
firebase functions:config:set nadra.api_url="https://api.nadra.gov.pk/verify"
firebase functions:config:set nadra.api_key="your-api-key"
```

### Next Steps

1. Obtain NADRA API credentials
2. Replace placeholder API call with actual implementation
3. Test with real NADRA API
4. Deploy to production


