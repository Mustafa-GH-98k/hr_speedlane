import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import passport from 'passport';
import express, { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { readPrisma, writePrisma } from '@/prisma';
import { AuthProvider, UserRole } from '@prisma/client';
import { getRefreshTokenExpiration } from '@/utils/tokenExpiry';
import { v4 as uuidv4 } from 'uuid';
import { ACCESS_TOKEN_EXPIRATION } from '@/constants';
import { NotFoundError } from '@/errorHandlers/apiErrors';


interface HandleGoogleLoginCallbackParams {
  providerUserId: string;
  firstName: string;
  lastName: string;
  email: string;
  photo?: string;
}

export const handleGoogleLoginCallback = async ({
  providerUserId,
  email,
  firstName,
  lastName,
  photo,
}: HandleGoogleLoginCallbackParams) => {  
  // this function always succeeds in logging in 

  // check google id exists in auth table and has provider 'google'
  if (!process.env.JWT_SECRET) {
    throw new Error('Internal Server Error - Missing Environment Variable');
  }

  const sessionId = uuidv4();
  const refreshToken = uuidv4();
  const refreshTokenExpiresAt = getRefreshTokenExpiration();

  
  const userAuth = await readPrisma.userAuthMethod.findUnique({
    where : {
      provider_providerUserId: {
        provider: AuthProvider.GOOGLE ,
        providerUserId : providerUserId
      } 
    } , include : {
      user : {
        select : {
          id : true ,
          role : true
        }
      }
    }
  });

  if(userAuth){
    // found google provider method for user
    const user = userAuth.user;
    const userId = user.id;
    const userRole = user.role;
  
    const session_jwt_playload = {
      sessionId,
      userId,
      userRole,
    };


    await writePrisma.userSession.upsert({
      where: { userId: userId },
      update: {
        refreshToken ,
        refreshTokenExpiresAt ,
        sessionId
      },
      create: {
        userId,
        refreshToken ,
        refreshTokenExpiresAt ,
        sessionId
      },
    });


  const accessToken = jwt.sign(session_jwt_playload, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRATION,
  });

  return { accessToken, refreshToken };
  }
  
  // if not check if there is an existing account with the same email
  const user = await readPrisma.user.findUnique({
    where: { email: email },
  });
  
  if(user){
    
    // found already registered email
    // link google + create session

    
    const userId = user.id;
    const userRole = user.role;

    // link existing user account to google 
    await writePrisma.userAuthMethod.create({
      data: {
        provider: AuthProvider.GOOGLE,
        providerUserId: providerUserId,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });
  
    const session_jwt_playload = {
      sessionId,
      userId,
      userRole,
    };


    await writePrisma.userSession.upsert({
      where: { userId: userId },
      update: {
        refreshToken ,
        refreshTokenExpiresAt ,
        sessionId
      },
      create: {
        userId,
        refreshToken ,
        refreshTokenExpiresAt ,
        sessionId
      },
    });


  const accessToken = jwt.sign(session_jwt_playload, process.env.JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRATION,
  });

  return { accessToken, refreshToken };
  }

  // if not create a new account for the user + link google 
  // need to fail here cause users are added by a root / admin accounts
  const newUser = await writePrisma.user.create({
    data: {
      email: email,
      firstName: firstName,
      lastName: lastName,
      role: UserRole.EMPLOYEE, //! minimal permissions
      locationId : 1 //! currently we have one location
    },
  });

  await writePrisma.userAuthMethod.create(
    {
      data: {
        provider: AuthProvider.GOOGLE,
        providerUserId: providerUserId,
        user: {
          connect: {
            email: email,
          },
        },
      },
    }
  );

  const newUserId = newUser.id;
  const newUserRole = newUser.role;

  const session_jwt_playload = {
    sessionId,
    newUserId,
    newUserRole
  };



  await writePrisma.userSession.upsert({
    where: { userId: newUserId },
    update: {
      refreshToken ,
      refreshTokenExpiresAt ,
      sessionId
    },
    create: {
      userId : newUserId,
      refreshToken ,
      refreshTokenExpiresAt ,
      sessionId
    },
  });


const accessToken = jwt.sign(session_jwt_playload, process.env.JWT_SECRET, {
  expiresIn: ACCESS_TOKEN_EXPIRATION,
});

return { accessToken, refreshToken };
};

