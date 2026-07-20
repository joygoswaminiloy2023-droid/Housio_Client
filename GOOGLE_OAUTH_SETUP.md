# Google OAuth Setup Guide

To enable Google login for Luxe AI Real Estate, follow these steps:

## 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable Google+ API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google+ API" and enable it

## 2. Configure OAuth 2.0 Credentials

1. Go to "APIs & Services" > "Credentials"
2. Click "Create Credentials" > "OAuth client ID"
3. Select "Web application" as the application type
4. Configure the following:

### Authorized JavaScript Origins
```
http://localhost:3000
```

### Authorized Redirect URIs
```
http://localhost:3000/api/auth/callback/google
```

For production, add your production domain:
```
https://yourdomain.com
https://yourdomain.com/api/auth/callback/google
```

5. Click "Create" and save the **Client ID** and **Client Secret**

## 3. Update Environment Variables

Add the following to your `.env.local` file:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-generate-a-random-string
GOOGLE_CLIENT_ID=your-google-client-id-here
GOOGLE_CLIENT_SECRET=your-google-client-secret-here
```

### Generate NEXTAUTH_SECRET
Run this command to generate a secure secret:
```bash
openssl rand -base64 32
```

## 4. Restart the Development Server

After updating the environment variables, restart the Next.js server:

```bash
npm run dev
```

## 5. Test Google Login

1. Navigate to http://localhost:3000/login
2. Click the "Sign in with Google" button
3. Complete the Google OAuth flow
4. You should be redirected to the dashboard after successful authentication

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Make sure the authorized redirect URI in Google Console matches exactly
- Check for trailing slashes and protocol (http vs https)

### Error: "unauthorized_client"
- Verify that the Client ID and Client Secret are correct
- Ensure the Google Cloud project has the Google+ API enabled

### Error: "access_denied"
- The user may have denied the permission request
- Check the OAuth consent screen configuration

## Production Deployment

For production deployment:

1. Update authorized origins and redirect URIs in Google Console
2. Set environment variables in your hosting platform
3. Ensure HTTPS is enabled (required for OAuth in production)
4. Update `NEXTAUTH_URL` to your production domain

## Additional Notes

- Google OAuth uses JWT tokens internally
- User information from Google (name, email, avatar) is automatically synced
- OAuth users are assigned the default "USER" role
- You can customize the role assignment in the AuthContext callback