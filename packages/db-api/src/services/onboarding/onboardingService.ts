import { CompanyIndustry, CompanyNeed, CompanyRole, CompanySize } from "@prisma/client";
import { BadRequestError, UnauthorizedError } from "@/errorHandlers/apiErrors"
import { readPrisma, writePrisma } from "@/prisma"
import { UserRole } from "@prisma/client"

interface CreateOnboardingParams {
    userId : number ,
    companyName: string,
    subdomain : string ,
    size : CompanySize,
    industry : CompanyIndustry
    otherIndustry ?: string //  optional free text if industry = OTHER
    selectedNeed : CompanyNeed ,
    companyOwnerRole : CompanyRole ,
    companyOwnerRoleOther ?: string

  }

// has onboarded ? 


const hasCompletedOnboarding = async (userId: number)=>
{   
    const user = await readPrisma.user.findUnique({
        where: {
            id: userId,
        } , include: {
            companyOwner: true,
            companyOwnerRole: true
        }
    },)

    //is user admin ?
    if(user?.role !== UserRole.ADMIN){
        throw new UnauthorizedError('Unauthorized access')
    }

    //NOTE : separate checks for the two below as if one exists but the other don't --> some error has happened

    // is there a company for this user? 
    if(!!user?.companyOwner && user?.companyOwner.userId == userId){
       return true 
    }

    // is there a company role for this user?
    if(!!user?.companyOwnerRole && user?.companyOwnerRole.userId == userId){
        return true 
    }

    return false
}

// onboarding creates stuff
export const createOnboarding = async ({userId , companyName, subdomain, size, industry, otherIndustry, selectedNeed , companyOwnerRole , companyOwnerRoleOther}: CreateOnboardingParams) => {

    if(await hasCompletedOnboarding(userId)){
        throw new BadRequestError('User has already completed onboarding')
    }

    //check if subdomain already exists
    const subdomainExists = await readPrisma.company.findUnique({
        where: {
            subDomain: subdomain,
        }
    })

    if(subdomainExists){
        throw new BadRequestError('Subdomain already exists')
    }

    let company;

    if(industry === CompanyIndustry.OTHER){
        if(!otherIndustry){
            throw new BadRequestError('otherIndustry is required when industry is OTHER')
        } 

        company = await writePrisma.company.create({
            data: {
                name: companyName,
                subDomain : subdomain,
                size : size,
                industry : industry,
                otherIndustry : otherIndustry,
                selectedNeed : selectedNeed
            }
        })
    }else{
        company = await writePrisma.company.create({
            data: {
                name: companyName,
                subDomain : subdomain,
                size : size,
                industry : industry,
                selectedNeed : selectedNeed
            }
        })
    }
    
    await writePrisma.companyOwner.create({
        data: {
            userId : userId,
            companyId : company.id
        }
    })

    if(companyOwnerRole === CompanyRole.OTHER){
        if(!companyOwnerRoleOther){
            throw new BadRequestError('companyOwnerRoleOther is required when companyOwnerRole is OTHER')
        } 

        await writePrisma.companyOwnerRole.create({
            data: {
                userId : userId,
                companyId : company.id,
                role : CompanyRole.OTHER,
                otherRole : companyOwnerRoleOther
            }
        })
    }else{
        await writePrisma.companyOwnerRole.create({
            data: {
                userId : userId,
                companyId : company.id,
                role : companyOwnerRole
            }
        })
    }

    return {message : "Onboarding successful"};
}