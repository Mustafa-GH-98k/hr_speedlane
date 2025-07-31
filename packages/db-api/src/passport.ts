import {
  Strategy as GoogleStrategy,
  Profile as GoogleProfile,
  VerifyCallback as VerifyGoogleCallback,
} from 'passport-google-oauth20';
import {
  Strategy as Auth0Strategy,
  Profile as Auth0Profile,
  ExtraVerificationParams,
} from 'passport-auth0';

import passport from 'passport';
import { AuthProvider } from '@prisma/client';

type VerifyAuth0Callback = (
  err?: Error | null | unknown,
  user?: Express.User | false,
  info?: object,
) => void;

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    (
      accessToken: string,
      refreshToken: string,
      profile: GoogleProfile,
      done: VerifyGoogleCallback,
    ) => {
      // pass the google verified payload onto the next middleware / route

      const userPayload = {
        providerUserId: profile.id,
        firstName: profile.name?.givenName,
        lastName: profile.name?.familyName,
        email: profile.emails?.[0].value,
        photoUrl: profile.photos?.[0].value,
        provider: AuthProvider.GOOGLE,
      };
      return done(null, userPayload);
    },
  ),
);

passport.use(
  new Auth0Strategy(
    {
      domain: process.env.AUTH0_DOMAIN!,
      clientID: process.env.AUTH0_CLIENT_ID!,
      clientSecret: process.env.AUTH0_CLIENT_SECRET!,
      callbackURL: process.env.AUTH0_CALLBACK_URL!,
      state: true,
    },
    (
      accessToken: string,
      refreshToken: string,
      extraParams: ExtraVerificationParams,
      profile: Auth0Profile,
      done: VerifyAuth0Callback,
    ) => {
      const userPayload = {
        providerUserId: profile.id,
        firstName: profile.name?.givenName, //TODO check if adding username instead if first name not provided
        lastName: profile.name?.familyName,
        email: profile.emails?.[0].value, //TODO decide if fail if email not verified
        photo: profile.photos?.[0].value || profile._json.picture,
        provider: AuthProvider.AUTH0,
      };

      return done(null, userPayload);
    },
  ),
);
