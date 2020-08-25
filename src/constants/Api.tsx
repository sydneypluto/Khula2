import { GraphQLClient } from 'graphql-request'
import { GRAPH_API, _IsLink } from 'constants/index'
import { lshREMOVEAUTH, lshSAVEAUTH, lshGETAUTH } from 'constants/LocalStorageService';
import NavigationService from './NavigationService';
import { IAuthResponseDTO, IGenericResponseDTO, IClientUserProfile } from "constants/interfaces";
import { raSET_USER } from '../appredux/actions';

function graphqlRequestHandler(name: any, query: any, variables: any, headers = {}): Promise<any> {
    return new Promise(
        (resolve, reject) => {
            let client = headers === null ? new GraphQLClient(GRAPH_API) : new GraphQLClient(GRAPH_API, { headers })
            client.request(query, variables)
                .then((data: any) => {
                    resolve(name ? data[name] : data)
                })
                .catch((error: any) => {
                    let shouldReject = true
                    if (error.response) {
                        error.response.errors.forEach((item: any) => {
                            if (item.message.toLocaleLowerCase().includes("not authenticate")) {
                                shouldReject = true;
                                lshREMOVEAUTH()
                                NavigationService.navigate('/token-expired');
                            }
                        })

                    }
                    if (shouldReject) {
                        reject(error.response ? error.response.errors ? error.response.errors.map((i: any) => i.message) : error.response : error)
                    }
                })
        }
    )
}

export async function apiDASHBOARDLOGIN(username: string, password: string, registrationId: string = ""): Promise<IGenericResponseDTO> {
    return new Promise(
        (resolve, reject) => {
            const query = `
                    query variables($username:String!,$password:String!, $registrationId: String!){
                        dashboardLogin(username:$username,password:$password, registrationId:$registrationId){
                            token
                            success
                            message
                            state
                            verified
                        }
                    }`
            const variables = {
                username,
                password,
                registrationId
            }
            resolve({ success: true })
            /*
            graphqlRequestHandler("dashboardLogin", query, variables)
                .then(data => {
                    const auth = data as IAuthResponseDTO
                    if (auth.success) {
                        lshSAVEAUTH(auth).then((d) => {
                            if (d.success) {
                                apiGETMYDASHBOARDPROFILE().then(d => {
                                    resolve(d)
                                })
                            } else {
                                reject({ message: d.message })
                            }
                        })
                    } else {
                        reject({ message: auth.message })
                    }
                })
                .catch(error => {
                    reject(error)
                })*/
        }
    )

};

export async function apiGETMYDASHBOARDPROFILE(): Promise<IGenericResponseDTO> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                query {
                    getMyDashboardProfile{
                        name
                        email
                        phone
                        location
                        picture
                        latlong
                        verified
                        company{
                            id
                            name
                            image
                        }
                    }
                }`
                const variables = {}
                resolve({ success: true })
                /*
                graphqlRequestHandler("getMyDashboardProfile", query, variables, headers)
                    .then(data => {
                        const user = data as IClientUserProfile
                        if (user) {
                            raSET_USER(user)
                            resolve({ success: true })
                        } else {
                            reject({ message: "no user data" })
                        }
                    })
                    .catch(error => {
                        reject(error)
                    })*/
            }
        )
    })
};
