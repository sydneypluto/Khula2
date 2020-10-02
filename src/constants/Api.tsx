import { GraphQLClient } from 'graphql-request'
import { GRAPH_API } from 'constants/index'
import { lshREMOVEAUTH, lshSAVEAUTH, lshGETAUTH } from 'constants/LocalStorageService';
import NavigationService from './NavigationService';
import {
    IAuthResponseDTO,
    IFarmInputInvoice,
    IGenericResponseDTO,
    ISupplierUserInput,
    ISupplierUserProfile
} from "constants/interfaces";
import { raSET_USER } from 'appredux/actions';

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

export async function login(email: string, password: string): Promise<IGenericResponseDTO> {
    return new Promise(
        (resolve, reject) => {
            const query = `
                    query variables($email:String!,$password:String!){
                        farmInputSupplierLogin(email:$email,password:$password){
                            token
                            success
                            message
                            state
                            verified
                        }
                    }`
            const variables = { email, password }
            graphqlRequestHandler("farmInputSupplierLogin", query, variables)
                .then((auth: IAuthResponseDTO) => {
                    if (auth.success) {
                        lshSAVEAUTH(auth).then((d) => {
                            if (d.success) {
                                saveMyProfile().then(d => {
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
                })
        }
    )
}

export async function saveMyProfile(): Promise<IGenericResponseDTO> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                query {
                    farmInputSupplier{
                        id
                        name
                        surname
                        email
                        phone
                        pictureUrl
                        address
                        latlong
                        isActive
                        depot {
                            id
                            nulandisId
                            code
                            name
                            isActive
                            contact
                            phone
                            address1
                            address2
                            address3
                            address4
                            address5
                            latitude
                            longitude
                        }
                    }
                }`
                const variables = {}
                graphqlRequestHandler("farmInputSupplier", query, variables, headers)
                    .then((user: ISupplierUserProfile)  => {
                        if (user) {
                            raSET_USER(user)
                            resolve({ success: true })
                        } else {
                            reject({ message: "no user data" })
                        }
                    })
                    .catch(error => {
                        reject(error)
                    })
            }
        )
    })
}

export async function getTeam(): Promise<ISupplierUserProfile[]> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                query {
                    farmInputSuppliersMyTeam{
                        id
                        name
                        surname
                        email
                        phone
                        pictureUrl
                        address
                        latlong
                        isActive
                        depot{
                            id
                            nulandisId
                            code
                            name
                            isActive
                            contact
                            phone
                            address1
                            address2
                            address3
                            address4
                            address5
                            latitude
                            longitude
                        }
                    } 
                }`
                const variables = {}
                graphqlRequestHandler("farmInputSuppliersMyTeam", query, variables, headers)
                    .then((teamMembers: ISupplierUserProfile[])  => {
                        resolve(teamMembers)
                    })
                    .catch(error => {
                        reject(error)
                    })
            }
        )
    })
}

export async function addTeamMember(user: ISupplierUserProfile, teamMember: ISupplierUserInput): Promise<IGenericResponseDTO> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                    mutation variables($input: FarmInputSupplierInput!){
                        farmInputSupplierSignUp(input: $input){
                            message
                            success
                            state
                            verified
                        }
                    }
                `
                const variables = {input: teamMember}
                graphqlRequestHandler("farmInputSupplierSignUp", query, variables, headers)
                    .then((response: IGenericResponseDTO)  => {
                        resolve(response)
                    })
                    .catch(error => {
                        reject(error)
                    })
            }
        )
    })
}

export async function updateTeamMember(user: ISupplierUserProfile, teamMember: any): Promise<IGenericResponseDTO> {
    console.log("updateTeamMember teamMember", teamMember)
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                    mutation variables($input: FarmInputSupplierInput!){
                        farmInputSupplierSave(input: $input){
                            id
                        }
                    }
                `
                const variables = {input: teamMember}
                graphqlRequestHandler("farmInputSupplierSave", query, variables, headers)
                    .then((response: ISupplierUserProfile)  => {
                        resolve({success: true})
                    })
                    .catch(error => {
                        console.error(error)
                        reject(error)
                    })
            }
        )
    })
}

export async function deleteTeamMember(user: ISupplierUserProfile, teamMemberId: string): Promise<IGenericResponseDTO> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                    mutation variables($id: ID!){
                        farmInputSupplierDelete(id: $id)
                    }
                `
                const variables = {id: parseInt(teamMemberId)}
                graphqlRequestHandler("farmInputSupplierDelete", query, variables, headers)
                    .then((response: boolean)  => {
                        resolve({success: true})
                    })
                    .catch(error => {
                        reject(error)
                    })
            }
        )
    })
}


export async function getDepotOrders(): Promise<IFarmInputInvoice[]> {
    return lshGETAUTH().then(data => {
        const headers = {
            Authorization: data
        }
        return new Promise(
            (resolve, reject) => {
                const query = `
                query {
                    farmInputInvoicesAtDepot{
                        id
                        invoiceNumber
                        insertedDate
                        updatedDate
                        isPaid
                        latitude
                        longitude
                        address
                        total
                        outstanding
                        orders{
                            id
                            quantity
                            price
                            isDelivered
                            dueDate
                            product{
                                id
                                name
                                category
                                stockCode
                                size
                                measurement
                                grade
                                activeIngredient
                                tradeName
                                image
                            }
                        }
                        farmer{
                            id
                            name
                            surname
                            email
                            phone
                            image
                        }
                        orderStatus{
                            index
                            status
                            description
                        }
                    } 
                }`
                const variables = {}
                graphqlRequestHandler("farmInputInvoicesAtDepot", query, variables, headers)
                    .then((invoices: IFarmInputInvoice[])  => {
                        resolve(invoices)
                    })
                    .catch(error => {
                        reject(error)
                    })
            }
        )
    })
}