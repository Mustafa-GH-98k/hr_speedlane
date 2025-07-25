import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import passport from 'passport';
import { AuthProvider } from '@prisma/client';

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
  },
  (accessToken: string, refreshToken: string, profile: Profile, done: VerifyCallback) => {
    // pass the google verified payload onto the next middleware / route

    const userPayload = {
      providerUserId: profile.id,
      firstName : profile.name?.givenName,
      lastName : profile.name?.familyName,
      email: profile.emails?.[0].value,
      photo: profile.photos?.[0].value,
      provider : AuthProvider.GOOGLE
      
    };
    return done(null, userPayload);
  }
));

