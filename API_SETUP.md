# API Configuration Guide

## Current Issue

The login is failing with a 500 error because the API base URL is not properly configured.

## Setup Instructions

1. **Configure API URL**: Update the `.env` file with your actual API endpoint:

   ```
   VITE_API_BASE_URL=https://your-api-domain.com/api/
   ```

2. **For local development**, if your API runs on a different port:

   ```
   VITE_API_BASE_URL=http://localhost:8080/api/
   ```

3. **Restart the development server** after changing environment variables:
   ```bash
   npm run dev
   ```

## Changes Made

1. **Fixed axios configuration**: Now using a configured axios instance with proper base URL
2. **Improved error handling**: Better error messages for different HTTP status codes
3. **Added validation**: Checks for empty username/password
4. **Enhanced UX**: Loading states and Enter key support
5. **Better debugging**: More detailed error logging

## Next Steps

- Set the correct `VITE_API_BASE_URL` in your `.env` file
- Ensure your API server is running and accessible
- Check API server logs if 500 errors persist

The login should work properly once the correct API URL is configured.
