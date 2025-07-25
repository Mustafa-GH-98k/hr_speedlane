import { Strategy as GoogleStrategy, Profile as GoogleProfile, VerifyCallback } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy , Profile as GitHubProfile} from 'passport-github2';
import passport from 'passport';

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: process.env.GOOGLE_CALLBACK_URL,
  },
  (accessToken: string, refreshToken: string, profile: GoogleProfile, done: VerifyCallback) => {
    // pass the google verified payload onto the next middleware / route

    const userPayload = {
      providerUserId: profile.id,
      firstName : profile.name?.givenName,
      lastName : profile.name?.familyName,
      email: profile.emails?.[0].value,
      photo: profile.photos?.[0].value,
      
    };
    return done(null, userPayload);
  }
));


passport.use(new GitHubStrategy(
  {
    clientID: process.env.GITHUB_CLIENT_ID!,
    clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    callbackURL: process.env.GITHUB_CALLBACK_URL!,
  },
  (accessToken: string, refreshToken: string, profile: GitHubProfile, done: VerifyCallback) => {
    
    const userPayload = {
      providerUserId: profile.id,
      firstName : profile.name?.givenName,
      lastName : profile.name?.familyName,
      email: profile.emails?.[0].value,
      photo: profile.photos?.[0].value,
      
    };
    return done(null, userPayload);
  }
));