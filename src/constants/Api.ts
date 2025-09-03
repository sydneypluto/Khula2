import {GraphQLClient} from 'graphql-request';
import {
  _IsLink,
  _ToTitleCase,
  FILE_API,
  GRAPH_API,
  ANALYTICS_API,
  IlogisticsTypeId,
  EApplicationStateType,
} from 'constants/index';
import {
  lshGETAUTH,
  lshREMOVEAUTH,
  lshSAVEAUTH,
} from 'services/LocalStorageService';
import NavigationService from 'services/NavigationService';
import {
  IDeliveryCost,
  IDeliveryLocationInput,
  IDeliveryProductInput,
  IFarmInputProductDepotInfoInput,
  IAuthResponse,
  ICompanyInput,
  ISupplierCompanyProfile,
  ICompletedSupportForm,
  ICreateInvoiceResponse,
  ICreateQuoteResponse,
  IDepot,
  IDepotStatistics,
  IFarmer,
  IFarmInputInvoice,
  IFarmInputProduct,
  IFarmInputProductDepotInfo,
  IFarmInputProductInput,
  IFarmInputProductSubCategory,
  IFarmInputProductSubSubCategory,
  IFarmInputQuote,
  IFarmInputQuoteLineItem,
  IGenericResponse,
  IInputMessage,
  IInputQuoteAddress,
  IInputQuoteProductInput,
  IInvoiceSupportingDocumentInput,
  IOrderReplacement,
  IProductPromoteInput,
  IProvince,
  IQuoteMessage,
  IQuoteSupportingDocumentInput,
  ISupplierCompanyPermissionsInput,
  ISupplierUserInput,
  ISupplierUserPermission,
  ISupplierUserProfile,
  ISupportCustomer,
  ISupportingDocument,
  ISupportMessage,
  IUser,
  IFarmerSignUpInput,
  IFarmerAddressInput,
  IBug,
  ISupplierAnalytics,
  IFarmInputPurchaseOrder,
  IGenericType,
  IWalletStatement,
  IPurchaseOrderSupportingDocumentInput,
  IInvoiceBundle,
  IFarmInputCreditNote,
  IFarmInputCreditNoteLineItemInput,
  IFarmInputCreditNoteLineItem,
  IFarmInputProgram,
  IProduce,
  ISoilSampling,
  IFarmInputProgramInput,
  IFdApplicationType,
  IFdUser,
  ITraderApplication,
  IFdCrop,
  IFdFarm,
  IUpdateFdFarm,
  ISaveFdProductionPlanDto,
  IFdProductionPlan,
  ISaveFdProductionHistory,
  IFdProductionHistory,
  ISaveFdFinancialPerformance,
  IFdFinancialPerformance,
  IFdApplicationDocType,
  ISaveFdDoc,
  ILayerResponse,
  IPolygonData,
  ILinkedGpayAccount,
  EGPAY_ACCOUNT_TYPE,
  IGpayAccount,
  IPolygonInput,
  ISaveFdOperatingCost,
  IFdOperatingCost,
  IFdFarmAssetList,
  ISaveFdFarmAsset,
  IFdLiability,
  ISaveLiability,
  IFdProductionCost,
  ISaveProductionCost,
  IAiBusinessPlan,
  IFarmTeam,
  ICustomerSupplier,
  IFarmRiskBasic,
  IFarmRiskByApp,
  ICreateFarmRiskDto,
  IRunItcTraderApplicationDto,
  IitcDoc,
  ICompanyItcDoc,
  IPerformCompanyCreditCheckDto,
  IFdFundingAsk,
  IFdFundingRequestCost,
  IWidget,
  IWidgetInput,
  IApplicationOwnershipType,
  ICreateApplicationOwnershipDto,
} from 'constants/interfaces';
import {reduxClearAll, reduxSetUser} from 'appredux/actions';
import SocketService from 'services/SocketService';

export const graphqlRequestHandler = (
  name: any,
  query: any,
  variables: any,
  headers = {},
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const client = new GraphQLClient(GRAPH_API, {
      headers: {
        ...headers,
        ...{platform: 'WEB_SUPPLIER', requestSourceUserType: 'supplier'},
      },
    });
    client
      .request(query, variables)
      .then((data: any) => {
        resolve(name ? data[name] : data);
      })
      .catch((error: any) => {
        let shouldReject = true;
        if (error.response) {
          error.response.errors.forEach((item: any) => {
            const tokenErrorMessages = [
              'not authenticate',
              'user does not have access to this method', // todo fix token validation, should return not authenticate
            ];
            if (tokenErrorMessages.includes(item.message.toLocaleLowerCase())) {
              shouldReject = true;
              lshREMOVEAUTH();
              reduxClearAll();
              NavigationService.navigate('/token-expired');
            }
          });
        }
        if (shouldReject) {
          reject(
            error.response
              ? error.response.errors
                ? error.response.errors.map((i: any) => i.message)
                : error.response
              : error,
          );
        }
      });
  });
};

/**
 * Api to log in a user to platform
 * @param {string} email
 * @param {string} password
 * @return {Promise}
 */
export async function apiLOGIN(
  email: string,
  password: string,
): Promise<IGenericResponse> {
  return new Promise((resolve, reject) => {
    const query = `
                    query variables($email:String!,$password:String!){
                        farmInputSupplierLogin(email:$email,password:$password){
                            token
                            success
                            message
                            state
                            verified
                        }
                    }`;
    const variables = {email, password};
    graphqlRequestHandler('farmInputSupplierLogin', query, variables)
      .then((auth: IAuthResponse) => {
        if (auth.success) {
          auth?.token && SocketService.setOnline(auth?.token);
          lshSAVEAUTH(auth).then((d) => {
            if (d.success) {
              apiSAVEMYPROFILE().then((d) => {
                resolve(d);
              });
            } else {
              const error = new Error(d.message);
              reject(error);
            }
          });
        } else {
          resolve(auth);
        }
      })
      .catch((error) => {
        reject(error);
      });
  });
}

// eslint-disable-next-line @typescript-eslint/naming-convention
export const apiGetNDVI = async (
  startDate: string,
  endDate: string,
  polygons?: IPolygonData[],
): Promise<ILayerResponse[]> => {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const query = `
    query variables ($polygons: [PolygonInput!]!, $startDate: String!, $endDate: String!) {
      getNDVI(polygons: $polygons, endDate: $endDate, startDate: $startDate) {
        url
        error
       
      }
    } 
  `;
    const variables = {startDate, endDate, polygons};
    return new Promise(async (resolve, reject) => {
      graphqlRequestHandler('getNDVI', query, variables, headers)
        .then((data) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
};

export const apiFieldLayers = async (
  startDate: string,
  endDate: string,
  polygons?: IPolygonData[],
): Promise<ILayerResponse[][]> => {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const query = `
    query variables ($polygons: [PolygonInput!]!, $startDate: String!, $endDate: String!) {
      getFieldLayers(polygons: $polygons, endDate: $endDate, startDate: $startDate) {
        url
        error
         riskLevel
        layer
      }
    } 
  `;
    const variables = {startDate, endDate, polygons};
    return new Promise(async (resolve, reject) => {
      graphqlRequestHandler('getFieldLayers', query, variables, headers)
        .then((data) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
};

export async function apiGenerateAiProgram(
  soilSampleData: ISoilSampling,
): Promise<any> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const query = `
  query variables($soilData: aiProgramInput!) {
      generateSoilSampling(soilData: $soilData) {
              applicationStage
              week
              product {
              id
              name
              price
              image
              }
              applicationStyle
              applicationRate
              notes
          }
  }


`;

    const variables = {
      soilData: soilSampleData,
    };
    console.log('var', variables);

    return new Promise(async (resolve, reject) => {
      graphqlRequestHandler('generateSoilSampling', query, variables, headers)
        .then((data) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetProgramProducts(): Promise<IFarmInputProduct[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
          query{
              farmInputProducts{
                  id
                  name
                  price
                  category
                  stockCode
                  image
                  size
                  measurement
                  productType
                  activeIngredient
                  tradeName
                  labelLink
                  subCategoryId
                  subCategoryName
                  isActive
                  grade
                  promotedPrice
              } 
          }`;
      const variables = {};
      graphqlRequestHandler('farmInputProducts', query, variables, headers)
        .then((products: IFarmInputProduct[]) => resolve(products))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGenerateKhulaProgram(
  inputData?: IFarmInputProgramInput,
): Promise<any> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const lines = inputData?.lines || [];
    const vars = {
      id: inputData?.id ? Number(inputData.id) : undefined,
      active: true,
      farmerId: inputData?.farmerId,
      produceId: inputData?.produceId,
      type: inputData?.type,
      status: 'Submitted',
      hectares: inputData?.hectares,
      lines: lines.map((line) => ({
        id: line.id ? Number(line.id) : undefined,
        productId: line.productId,
        when: line.when,
        quantity: line.quantity,
        PHI: line.PHI || 0,
        applicationRate: line.applicationRate,
        applicationUnit: line.applicationUnit,
        applicationType: line.applicationType,
        applicationTypePerHectare: line.applicationTypePerHectare,
        comment: line.comment,
        price: line.price,
      })),
    };
    const query = `
        mutation variables($input: FarmInputProgramInput!) {
              farmInputProgramSave(input: $input) {
                id
                createdDate
                active
                farmer {
                  id
                }
                produce {
                  id
                }
                type
                status
                lines {
                  id
                  programId
                  product {
                    id
                    name
                    price
                  }
                  price
                  when
                  quantity
                  PHI
                  applicationRate
                  applicationUnit
                  applicationType
                  applicationTypePerHectare
                  comment
                }
              }
        }
`;

    const variables = {
      input: vars,
    };
    console.log('var', variables);

    return new Promise(async (resolve, reject) => {
      graphqlRequestHandler('farmInputProgramSave', query, variables, headers)
        .then((data) => {
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

/**
 * Api to save user's profile in redux
 * @return {Promise}
 */
export async function apiSAVEMYPROFILE(): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      // todo deprecate depot field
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
                        invitationCode
                        isAdmin
                        isKhulaAdmin
                        userId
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
                        depots {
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
                        company{
                            id
                            name
                            image
                            location
                            addressLine1
                            addressLine2
                            city
                            province
                            areaCode
                            depotPriceList
                            gpayEntityId
                            bankId
                            bankAccountTypeId
                            bankAccountNumber
                            bankBranchCode
                        }
                        brand{
                            id
                            name
                            image
                        }
                        mainSupplier{
                            id
                            name
                            image
                            marginPercentage
                        }
                        companyPermissions{
                            customers
                            customerApplications
                            customerWallet
                            customerFieldsAndLayers
                            customerPrograms
                            products
                            productsGlobalViewOnly
                            quotes
                            orders
                            fundingApplications
                            fundingApplicationsViewOnly
                            programs
                            programsViewOnly
                        }
                        permissions{
                            id
                            name
                        }
                    }
                }`;
      const variables = {};
      graphqlRequestHandler('farmInputSupplier', query, variables, headers)
        .then((user: ISupplierUserProfile) => {
          user.isAECI = user.mainSupplier?.id === '1';
          if (user) {
            reduxSetUser(user);
            resolve({success: true});
          } else {
            const error = new Error('no user data');
            reject(error);
          }
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiSendResetPasswordEmail(
  email: string,
): Promise<IGenericResponse> {
  return new Promise((resolve, reject) => {
    const variables = {username: email};
    const query = `
        query variables($username: String!){
            forgotPassword(username: $username){
                success
                message
            }
        }`;
    graphqlRequestHandler('forgotPassword', query, variables, {})
      .then((response: IGenericResponse) => resolve(response))
      .catch((error) => reject(error));
  });
}

export async function apiResetPassword(
  email: string,
  resetPasswordToken: string,
  newPassword: string,
): Promise<IGenericResponse> {
  return new Promise((resolve, reject) => {
    const variables = {
      username: email,
      token: resetPasswordToken,
      newPassword: newPassword,
    };
    const query = `
        mutation variables($username: String!, $newPassword: String!, $token: String!){
            resetPassword(username: $username, newPassword: $newPassword, token: $token){
                success
                message
            }
        }`;
    graphqlRequestHandler('resetPassword', query, variables, {})
      .then((response: IGenericResponse) => resolve(response))
      .catch((error) => reject(error));
  });
}

/**
 * Api to get user's team and save in redux
 * @return {Promise}
 */
export async function apiGetTeam(): Promise<ISupplierUserProfile[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    // todo deprecate depot field
    return new Promise((resolve, reject) => {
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
                        isAdmin
                        userId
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
                        depots{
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
                        company{
                            id
                            name
                            image
                            location
                            addressLine1
                            addressLine2
                            city
                            province
                            areaCode
                        }
                        brand{
                            id
                            name
                            image
                        }
                    } 
                }`;
      const variables = {};
      graphqlRequestHandler(
        'farmInputSuppliersMyTeam',
        query,
        variables,
        headers,
      )
        .then((teamMembers: ISupplierUserProfile[]) => {
          resolve(teamMembers);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiAddTeamMember(
  teamMember: ISupplierUserInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: FarmInputSupplierInput!){
              farmInputSupplierSignUp(input: $input){
                  message
                  success
                  state
                  verified
              }
          }
      `;
      const variables = {input: teamMember};
      graphqlRequestHandler(
        'farmInputSupplierSignUp',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateTeamMember(
  teamMember: ISupplierUserInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: FarmInputSupplierInput!){
              farmInputSupplierSave(input: $input){
                  id
              }
          }
      `;
      const variables = {input: teamMember};
      graphqlRequestHandler('farmInputSupplierSave', query, variables, headers)
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiRemoveTeamMember(
  teamMemberId: string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($id: ID!){
              farmInputSupplierDelete(id: $id)
          }
      `;
      const variables = {id: parseInt(teamMemberId)};
      graphqlRequestHandler(
        'farmInputSupplierDelete',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiFindTeamMember(
  email: string,
): Promise<ISupplierUserProfile | undefined> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {email};
    // todo deprecate depot field
    return new Promise((resolve, reject) => {
      const query = `
          query variables($email: String!){
              farmInputSupplierByEmail(email: $email){
                  id
                  name
                  surname
                  email
                  phone
                  pictureUrl
                  address
                  latlong
                  isActive
                  isAdmin
                  userId  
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
                  depots{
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
                  company{
                      id
                      name
                      image
                      location
                      addressLine1
                      addressLine2
                      city
                      province
                      areaCode
                  }
                  brand{
                      id
                      name
                      image
                  }
              }
          }
      `;
      graphqlRequestHandler(
        'farmInputSupplierByEmail',
        query,
        variables,
        headers,
      )
        .then((supplier: ISupplierUserProfile | undefined) => resolve(supplier))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetDepotOrders(
  limit?: number,
  farmerId?: number | string,
): Promise<IFarmInputInvoice[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {limit, farmerId};
    return new Promise((resolve, reject) => {
      const query = `
                query variables($limit: Int, $farmerId: ID){
                    farmInputInvoicesForSupplier(limit: $limit, farmerId: $farmerId){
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
                        deliveryType
                        vatExempt
                        orders{
                            id
                            quantity
                            price
                            isDelivered
                            dueDate
                            logisticsType
                            logisticsTypeName
                            product{
                                id
                                name
                                category
                                stockCode
                                size
                                price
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
                            address
                            farm{
                                id
                                name
                                sizeHectares
                                type
                                turnover
                                numberOfEmployees
                                province
                                latLong
                            }
                        }
                        orderStatus{
                            index
                            status
                            description
                        }
                        depot{
                            name
                        }
                    } 
                }`;
      graphqlRequestHandler(
        'farmInputInvoicesForSupplier',
        query,
        variables,
        headers,
      )
        .then((invoices: IFarmInputInvoice[]) => {
          invoices.forEach((invoice) => {
            invoice.currOrderStatus =
              invoice.orderStatus.find(
                (item) => item.status === 'IN_PROGRESS',
              ) || invoice.orderStatus[0];
            if (!_IsLink(invoice.farmer?.image)) {
              invoice.farmer.image = '';
            }
          });
          resolve(invoices);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetDepotOrder(id: number): Promise<IFarmInputInvoice> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
                query variables($id: ID!){
                    farmInputInvoice(id: $id){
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
                        deliveryType
                        documentUrl
                        logisticsCost
                        vatExempt
                        orders{
                            id
                            quantity
                            price
                            isDelivered
                            dueDate
                            logisticsType
                            logisticsTypeName
                            product{
                                id
                                name
                                category
                                stockCode
                                size
                                price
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
                            address
                            farm{
                                id
                                name
                                sizeHectares
                                type
                                turnover
                                numberOfEmployees
                                province
                                latLong
                            }
                        }
                        orderStatus{
                            index
                            status
                            description
                        }
                        depot{
                            name
                        }
                    } 
                }`;
      graphqlRequestHandler('farmInputInvoice', query, variables, headers)
        .then((invoice: IFarmInputInvoice) => {
          invoice.currOrderStatus =
            invoice.orderStatus.find((item) => item.status === 'IN_PROGRESS') ||
            invoice.orderStatus[0];
          if (!_IsLink(invoice.farmer?.image)) {
            invoice.farmer.image = '';
          }
          resolve(invoice);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetDepotQuotes(
  limit?: number,
  farmerId?: number | string,
): Promise<IFarmInputQuote[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {limit, farmerId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($limit: Int, $farmerId: ID){
              farmInputQuotationsForSupplier(limit: $limit, farmerId: $farmerId){
                  id
                  quoteNumber
                  insertedOn
                  updateDate
                  latitude
                  longitude
                  address
                  total
                  isForDelivery
                  state
                  isExpired
                  lineItems{
                      id
                      retailPrice
                      price
                      originalQuantity
                      quantity
                      product{
                          id
                          name
                          category
                          stockCode
                          size
                          price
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
                      address
                      farm{
                          id
                          name
                          sizeHectares
                          type
                          turnover
                          numberOfEmployees
                          province
                          latLong
                      }
                  }
                  depot{
                      name
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputQuotationsForSupplier',
        query,
        variables,
        headers,
      )
        .then((quotes: IFarmInputQuote[]) => {
          const mappedQuotes = quotes.map(mapQuoteResponse);
          resolve(mappedQuotes);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetDepotQuote(
  quoteId: number,
): Promise<IFarmInputQuote> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quoteId};
    return new Promise((resolve, reject) => {
      const query = `
          query variable($quoteId: ID!){
              farmInputQuotationForSupplier(quotationId: $quoteId){
                  id
                  quoteNumber
                  insertedOn
                  updateDate
                  latitude
                  longitude
                  address
                  total
                  isForDelivery
                  state
                  isExpired
                  logisticsCost
                  contactPersonName
                  contactPersonPhoneNumber
                  deliveryInstructions
                  lineItems{
                      id
                      retailPrice
                      price
                      costPrice
                      originalQuantity
                      quantity
                      product{
                          id
                          name
                          category
                          stockCode
                          size
                          price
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
                      address
                      farm{
                          id
                          name
                          sizeHectares
                          type
                          turnover
                          numberOfEmployees
                          province
                          latLong
                      }
                  }
                  depot{
                      id
                      name
                      address1
                      address2
                      address3
                      address4
                      address5
                      latitude
                      longitude
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputQuotationForSupplier',
        query,
        variables,
        headers,
      )
        .then((quote: IFarmInputQuote) => {
          resolve(mapQuoteResponse(quote));
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

const mapQuoteResponse = (quote: any): IFarmInputQuote => {
  if (!_IsLink(quote.farmer?.image)) {
    quote.farmer.image = '';
  }
  return {
    ...quote,
    id: parseInt(quote.id),
    formattedState: _ToTitleCase(quote.state.replaceAll('_', ' ')),
    deliveryType: quote.isForDelivery ? 'Delivery' : 'Collection',
  };
};

export async function apiUPDATEQUOTELINEITEM(
  lineItem: IFarmInputQuoteLineItem,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      productLineId: lineItem.id,
      quotedPrice: lineItem.price,
      quotedQuantity: lineItem.quantity,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $productLineId: ID!, 
            $quotedPrice: Float, 
            $quotedQuantity: Float
          ){
              updateFarmInputQuoteLineItem (
                productLineId: $productLineId, 
                quotedPrice: $quotedPrice, 
                quotedQuantity: $quotedQuantity
              ){
                  success
                  message
              } 
          }`;
      graphqlRequestHandler(
        'updateFarmInputQuoteLineItem',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => {
          if (!response.success) throw new Error(response.message);
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiDELETEQUOTELINEITEM(
  lineItemId: number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      productLineId: lineItemId,
      delete: true,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $productLineId: ID!, 
            $delete: Boolean,
          ){
              updateFarmInputQuoteLineItem (
                productLineId: $productLineId, 
                delete: $delete, 
              ){
                  success
                  message
              } 
          }`;
      graphqlRequestHandler(
        'updateFarmInputQuoteLineItem',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => {
          if (!response.success) throw new Error(response.message);
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiADDQUOTELINEITEM(
  quoteId: number,
  lineItem: IFarmInputQuoteLineItem,
): Promise<IFarmInputQuote> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      quoteId,
      lineItem: {
        stockCode: lineItem.product.stockCode,
        price: lineItem.price,
        quantity: lineItem.quantity,
      },
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $quoteId: ID!, 
            $lineItem: FarmInputQuoteLineItemInput!, 
          ){
              supplierAddFarmQuoteProductLine (
                quoteId: $quoteId, 
                lineItem: $lineItem, 
              ){
                  id
                  quoteNumber
              } 
          }`;
      graphqlRequestHandler(
        'supplierAddFarmQuoteProductLine',
        query,
        variables,
        headers,
      )
        .then((response) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSUBMITQUOTE(
  quoteId: number,
): Promise<IFarmInputQuote> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quoteId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($quoteId: ID!){
            supplierConfirmFarmQuoteChanges (
              quoteId: $quoteId, 
            ){
              id
              quoteNumber
            } 
          }`;
      graphqlRequestHandler(
        'supplierConfirmFarmQuoteChanges',
        query,
        variables,
        headers,
      )
        .then((response) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

/**
 * Api to get messages for specific order
 * @param {number} invoiceId
 * @return {Promise}
 */
export async function apiGETORDERMESSAGES(
  invoiceId: number,
): Promise<IInputMessage[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
            query variables($invoiceId: ID!){
                getInputMessages(lastId: 0, invoiceIndex: $invoiceId){
                    id
                    invoiceIndex
                    mType
                    sent
                    messageRead
                    sender
                    textMessageData{
                        id
                        textMessage
                    }
                    replacementData{
                        id
                        orderId
                        previousQuantity
                        previousPrice
                        quantity
                        price
                        response
                        editable
                        previousProduct{
                            id
                            name
                            stockCode
                            category
                            image
                        }
                        replacementProduct{
                            id
                            name
                            stockCode
                            category
                            image
                        }
                    }
                } 
            }`;
      const variables = {invoiceId};
      graphqlRequestHandler('getInputMessages', query, variables, headers)
        .then((messages: any[]) => {
          const mappedMessages: IInputMessage[] = messages.map((message) => ({
            id: message.id,
            invoiceId: message.invoiceIndex,
            // todo message type comes back as string. should be number
            messageType:
              message.mType === '1'
                ? 'TEXT'
                : message.mType === '2'
                ? 'IMAGE'
                : 'PRODUCT',
            date: new Date(parseInt(message.sent)),
            isRead: message.messageRead,
            senderType: message.sender === 1 ? 'FARMER' : 'SUPPLIER',
            textData: !message.textMessageData
              ? undefined
              : {
                  id: message.textMessageData.id,
                  message: message.textMessageData.textMessage,
                },
            productData: !message.replacementData
              ? undefined
              : {
                  ...message.replacementData,
                  response:
                    message.replacementData.response === 0
                      ? 'PENDING'
                      : message.replacementData.response === 1
                      ? 'ACCEPTED'
                      : 'REIMBURSEMENT',
                  previousProduct: message.replacementData.previousProduct,
                  replacementProduct:
                    message.replacementData.replacementProduct,
                },
          }));
          resolve(mappedMessages);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

/**
 * Api to send order message
 * @param {number} invoiceId
 * @param {string} message
 * @return {Promise}
 */
export async function apiSENDTEXTORDERMESSAGE(
  invoiceId: number,
  message: string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
            mutation variables($invoiceId: ID!, $message: String){
                inputChat(chatInput:{
                    invoiceIndex: $invoiceId
                    textMessage: $message,
                    mType:1
                }){
                    success
                    message
                }
            }`;
      const variables = {invoiceId, message};
      graphqlRequestHandler('inputChat', query, variables, headers)
        .then((response: IGenericResponse) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

/**
 * Api to send replacement order message
 * @param {IOrderReplacement} orderReplacement
 * @return {Promise}
 */
export async function apiSENDREPLACEMENTORDERMESSAGE(
  orderReplacement: IOrderReplacement,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      invoiceId: orderReplacement.invoiceId,
      orderId: orderReplacement.orderId,
      replacementProduct: orderReplacement.replacementProductStockCode,
      quantity: orderReplacement.quantity,
      price: orderReplacement.price,
    };
    return new Promise((resolve, reject) => {
      const query = `
                mutation variables(
                  $invoiceId: ID!, 
                  $orderId: ID!, 
                  $replacementProduct: String!, 
                  $quantity: Float!, 
                  $price: Float!){
                    inputChat(chatInput:{
                        mType:3,
                        invoiceIndex: $invoiceId
                        replacementInfo:{
                            orderId: $orderId
                            replacementProduct: $replacementProduct,
                            quantity: $quantity,
                            price: $price
                        }
                    }){
                        success
                        message
                    }
                }
            `;
      graphqlRequestHandler('inputChat', query, variables, headers)
        .then((response: IGenericResponse) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetInputProductsSummary(
  user: ISupplierUserProfile,
): Promise<IFarmInputProduct[]> {
  const queryName = user.isKhulaAdmin
    ? 'farmInputProducts'
    : 'farmInputProductsByMainSupplier';
  const queryVariables1 = user.isKhulaAdmin
    ? ''
    : 'variables($mainSupplierId: ID!)';
  const queryVariables2 = user.isKhulaAdmin
    ? ''
    : '(mainSupplierId: $mainSupplierId)';

  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
                query ${queryVariables1}{
                    ${queryName} ${queryVariables2}{
                        id
                        name
                        category
                        stockCode
                        price
                        image
                        isActive
                    } 
                }`;
      const variables = {mainSupplierId: user.mainSupplier?.id};
      graphqlRequestHandler(queryName, query, variables, headers)
        .then((products: IFarmInputProduct[]) => {
          resolve(products);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetInputProducts(
  user: ISupplierUserProfile,
  limit?: number,
  offset?: number,
): Promise<IFarmInputProduct[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
          query variables($limit: Int, $offset: Int){
              farmInputProductsForSupplier(limit: $limit, offset: $offset){
                  id
                  name
                  price
                  category
                  stockCode
                  image
                  size
                  measurement
                  productType
                  activeIngredient
                  tradeName
                  labelLink
                  subCategoryId
                  subCategoryName
                  isActive
                  grade
                  promotedPrice
                  mainSupplier{
                    id
                    name
                  }
                  brand{
                    id
                    name
                  }
              } 
          }`;
      const variables = {limit, offset};
      graphqlRequestHandler(
        'farmInputProductsForSupplier',
        query,
        variables,
        headers,
      )
        .then((products: IFarmInputProduct[]) => {
          resolve(products);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetInputProductNames(
  ids: number[],
): Promise<IFarmInputProduct[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
          query variables($ids: [ID!]){
              farmInputProducts(ids: $ids){
                  id
                  name
              } 
          }`;
      const variables = {ids};
      graphqlRequestHandler('farmInputProducts', query, variables, headers)
        .then((products: IFarmInputProduct[]) => resolve(products))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInputProduct(
  id: string,
): Promise<IFarmInputProduct> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($id: ID!){
              farmInputProduct (id: $id){
                  id
                  name
                  costPrice
                  price
                  category
                  stockCode
                  image
                  size
                  measurement
                  productType
                  activeIngredient
                  tradeName
                  labelLink
                  subCategoryId
                  subCategoryName
                  isActive
                  grade
                  lengthCm
                  widthCm
                  heightCm
                  weightKg
                  promotedPrice
                  description
                  brand{
                    id
                    name
                    image
                  }
                  provincialRestrictions{
                    id
                    name
                  }
                  relatedProducts{
                    id
                    name
                  }
                  bugs{
                    id
                    name
                    image
                  }
              } 
          }`;
      graphqlRequestHandler('farmInputProduct', query, variables, headers)
        .then((product: IFarmInputProduct) => resolve(product))
        .catch((error) => reject(error));
    });
  });
}

export async function apiProductExistsWithStockCode(
  stockCode: string,
): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {stockCode};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($stockCode: String!){
              farmInputProductByStockCode(stockCode: $stockCode){
                  id
                  name
                  price
                  stockCode
              } 
          }`;
      graphqlRequestHandler(
        'farmInputProductByStockCode',
        query,
        variables,
        headers,
      )
        .then((product: IFarmInputProduct) => resolve(!!product))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateInputProduct(
  input: IFarmInputProductInput | Partial<IFarmInputProductInput>,
): Promise<IFarmInputProduct> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: FarmInputProductInput!){
              farmInputProductSave(input: $input){
                  id
                  name
                  costPrice
                  price
                  category
                  stockCode
                  image
                  size
                  measurement
                  productType
                  activeIngredient
                  tradeName
                  labelLink
                  subCategoryId
                  subCategoryName
                  isActive
                  grade
                  brand{
                    id
                    name
                    image
                  }
                  provincialRestrictions{
                    id
                    name
                  }
                  description
              } 
          }`;
      const variables = {input};
      graphqlRequestHandler('farmInputProductSave', query, variables, headers)
        .then((product: IFarmInputProduct) => {
          resolve(product);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiUpdateInputOrderPaymentStatus(
  invoiceId: number,
  isPaid: boolean,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {invoiceId, isPaid};
      const query = `
          mutation variables($invoiceId: ID!, $isPaid: Boolean!){
              farmInputInvoiceSaveOrderPaymentStatus(id: $invoiceId, isPaid: $isPaid){
                  id
                  isPaid
              }
          }`;
      graphqlRequestHandler(
        'farmInputInvoiceSaveOrderPaymentStatus',
        query,
        variables,
        headers,
      )
        .then(() => {
          resolve({success: true});
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

/**
 * Api to update order status
 * @param {number} invoiceId
 * @param {number} orderStatusId
 * @return {Promise}
 */
export async function apiUpdateInputOrderStatus(
  invoiceId: number,
  orderStatusId: number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {invoiceId, orderStatusId};
      const query = `
                mutation variables($invoiceId: ID!, $orderStatusId: Int!){
                    farmInputInvoiceSaveOrderStatus(id: $invoiceId, orderStatusId: $orderStatusId){
                        id
                        orderStatus{
                            index
                            status
                            description
                        }
                    }
                }`;
      graphqlRequestHandler(
        'farmInputInvoiceSaveOrderStatus',
        query,
        variables,
        headers,
      )
        .then(() => {
          resolve({success: true});
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export function apiGetDepots(user: ISupplierUserProfile): Promise<IDepot[]> {
  return user.isKhulaAdmin
    ? apiGetAdminAllDepots()
    : apiGetSupplierActiveDepots(user.mainSupplier!.id);
}

export async function apiGetAdminAllDepots(ids?: string[]): Promise<IDepot[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {ids};
      const query = `
        query variables($ids: [ID!]){
          depots(ids: $ids){
            ${depotFields}
          }
        }
      `;
      graphqlRequestHandler('depots', query, variables, headers)
        .then((depots: IDepot[]) => resolve(mapDepotResponse(depots)))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetSupplierActiveDepots(
  mainSupplierId: string | number,
): Promise<IDepot[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {mainSupplierId};
      const query = `
        query variables($mainSupplierId: ID){
          supplierDepots(mainSupplierId: $mainSupplierId){
            ${depotFields}
          }
        }
      `;
      graphqlRequestHandler('supplierDepots', query, variables, headers)
        .then((depots: IDepot[]) => resolve(mapDepotResponse(depots)))
        .catch((error) => reject(error));
    });
  });
}

const depotFields = `
  id 
  name
  contact
  phone
  isActive
  latitude
  longitude
  address1
  address2
  address3
  address4
  address5
`;

const mapDepotResponse = (depots: IDepot[]) => {
  return depots
    .map((depot) => {
      depot.name = _ToTitleCase(depot.name);
      return depot;
    })
    .sort((a, b) => a.name.localeCompare(b.name));
};

export async function apiDepotSave(input: IDepot): Promise<IDepot> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {input};
      const query = `
        mutation variables($input: DepotInput!){
          depotSave(input: $input){
            ${depotFields}
          }
        }
      `;
      graphqlRequestHandler('depotSave', query, variables, headers)
        .then((depot: IDepot) => resolve(depot))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSENDQUOTETEXTMESSAGE(
  quoteId: number,
  message: string,
): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quotationIndex: quoteId, textMessage: message, mType: 1};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variables($quotationIndex: ID!, $textMessage: String!, $mType: ID!){
            sendQuoteMessage(quotationIndex: $quotationIndex, textMessage: $textMessage, mType: $mType){
                id
            } 
        }`;
      graphqlRequestHandler('sendQuoteMessage', query, variables, headers)
        .then((_: IQuoteMessage) => {
          resolve(true);
        })
        .catch((error) => reject(error));
    });
  });
}

export async function apiGETQUOTEMESSAGES(
  quoteId: number,
): Promise<IQuoteMessage[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quotationIndex: quoteId};
    return new Promise((resolve, reject) => {
      const query = `
        query variables($quotationIndex: ID!){
            getQuoteMessages(quotationIndex: $quotationIndex){
                id
                quotationIndex
                mType
                sent
                sender
                textMessage
            } 
        }`;
      graphqlRequestHandler('getQuoteMessages', query, variables, headers)
        .then((messages: any[]) => {
          const mappedMessages = messages.map((message) =>
            mapQuoteMessage(message),
          );
          resolve(mappedMessages);
        })
        .catch((error) => reject(error));
    });
  });
}

const mapQuoteMessage = (response: any): IQuoteMessage => {
  response.mType = parseInt(response.mType);
  const quoteMessage: IQuoteMessage = {
    id: response.id,
    quoteId: response.quotationId,
    messageType:
      response.mType === 1
        ? 'TEXT'
        : response.mType === 2
        ? 'IMAGE'
        : 'PRODUCT',
    message: response.textMessage,
    senderType: response.sender === 0 ? 'FARMER' : 'SUPPLIER',
    date: new Date(parseInt(response.sent)),
  };
  return quoteMessage;
};

export async function apiGetDepotStatistics(
  startDate?: Date,
  endDate?: Date,
  depotIds?: number[],
  farmerId?: string | number,
): Promise<IDepotStatistics> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      startDate: startDate?.toString(),
      endDate: endDate?.toString(),
      depotIds: depotIds,
      farmerId: farmerId,
    };
    return new Promise((resolve, reject) => {
      const query = `
          query variables($startDate: String, $endDate: String, $depotIds: [ID!], $farmerId: ID){
            depotStatistics(startDate: $startDate, endDate: $endDate, depotIds: $depotIds, farmerId: $farmerId){
              startDate
              endDate
              
              invoicesTotal
              invoicesCount
              paidInvoicesTotal
              paidInvoicesCount
              unpaidInvoicesTotal
              unpaidInvoicesCount
              completedInvoicesTotal
              completedInvoicesCount
              incompleteInvoicesTotal
              incompleteInvoicesCount
              paidAndIncompleteInvoicesTotal
              paidAndIncompleteInvoicesCount
              
              quotesTotal
              quotesCount
              activePendingQuotesTotal
              activePendingQuotesCount
              pendingQuotesTotal
              pendingQuotesCount
              completeQuotesTotal
              completeQuotesCount
              expiredQuotesTotal
              expiredQuotesCount
              rejectedQuotesTotal
              rejectedQuotesCount
            }
          }`;
      graphqlRequestHandler('depotStatistics', query, variables, headers)
        .then((stats: IDepotStatistics) => {
          stats.startDate = new Date(stats.startDate);
          stats.endDate = new Date(stats.endDate);
          resolve(stats);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetSupplierAnalytics(
  startDate: Date,
  endDate: Date,
  supplierId: number,
): Promise<ISupplierAnalytics> {
  const url = `${ANALYTICS_API}/getEvent/supplier/${supplierId}/${startDate.toISOString()}/${endDate.toISOString()}`;
  return fetch(url).then((response) => response.json());
}

export async function apiSearchFarmers(
  searchQuery: string,
  limit = 10,
): Promise<IFarmer[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      searchQuery: searchQuery,
      limit: limit,
    };
    return new Promise((resolve, reject) => {
      const query = `
          query variables($searchQuery: String!, $limit: Int){
              farmersBySearchQuery(searchQuery: $searchQuery, limit: $limit){
                  id
                  name
                  surname
                  email
                  phone
                  image
                  address
                  userId
                  farm{
                      id
                      name
                      sizeHectares
                      type
                      turnover
                      numberOfEmployees
                      province
                      fields{
                            soilData{
                            soilType
                            P
                            K
                            Ca
                            Mg
                            Na
                            pH
                            cations
                            anions
                            exchangeableAcidity
                          }
                           id
                           coordinates{
                            lat
                            lng
                          }
                          risks{
                            analysisDate
                            ndviRiskLevel
                            moistureRiskLevel
                            clRiskLevel
                            averageRainFall
                            maxTemperature
                            minTemperature
                          }
                        info{
                          hectares
                          fieldName
                          variety
                          plantPopulation
                          irrigation
                          expectedYield
                          produce{
                            id
                            name
                          }
                        }
                  }
                      
                      
                        farmPolygons{
                   
                      
                      
                      
                      
                      
                      soilData{
                        soilType
                        P
                        K
                        Ca
                        Mg
                        Na
                        pH
                        cations
                        anions
                        exchangeableAcidity

                      }
                    }
                  }
                }
            }`;
      graphqlRequestHandler('farmersBySearchQuery', query, variables, headers)
        .then((farmers: IFarmer[]) => {
          return resolve(farmers);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetNearestDepots(
  latitude: string,
  longitude: string,
): Promise<IDepot[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {latitude, longitude};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($latitude:String,$longitude:String){
              getDeports(latitude:$latitude,longitude:$longitude) {
                  id
                  deportId
                  name
                  address1
                  address2
                  address3
                  address4
                  address5
                  latitude
                  longitude
              }
          }`;
      graphqlRequestHandler('getDeports', query, variables, headers)
        .then((depots: IDepot[]) => {
          return resolve(depots);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiCreateQuote(
  farmerId: number,
  products: IInputQuoteProductInput[],
  deliveryAddress?: IInputQuoteAddress,
  isVatExempt?: boolean,
  specialInstructions?: {
    contactPersonName?: string;
    contactPersonPhoneNumber?: string;
    deliveryInstructions?: string;
  },
  logisticsCost?: number,
): Promise<ICreateQuoteResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {
      farmerId,
      inputs: products,
      deliveryAddress,
      vatExempted: isVatExempt,
      specialInstructions,
      logisticsCost,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $farmerId: ID, 
            $inputs: [FarmInputQuoteLineItemInput]!, 
            $deliveryAddress: DeliveryAddressInput,
            $vatExempted: Boolean,
            $specialInstructions: BuyInputsSpecialInstructions,
            $logisticsCost: Float,
          ){
              createFarmInputQuote(
                farmerId: $farmerId, 
                inputs: $inputs, 
                deliveryAddress: $deliveryAddress,
                vatExempted: $vatExempted,
                supplierIsCreating: true,
                specialInstructions: $specialInstructions
                logisticsCost: $logisticsCost
              ){
                  success
                  message
                  reference
                  quoteId
              }
            }`;
      graphqlRequestHandler('createFarmInputQuote', query, variables, headers)
        .then((response: ICreateQuoteResponse) => {
          if (response?.success) return resolve(response);
          else return reject(response.message);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiDownloadQuote(quoteId: number): Promise<string> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quoteId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($quoteId: ID!){
            farmRequestQuotationDocument(quotationId: $quoteId, download: true){
              success
              message
            }
          }`;
      graphqlRequestHandler(
        'farmRequestQuotationDocument',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => {
          if (response?.success) return resolve(response?.message ?? '');
          else return reject(response.message);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiDeleteQuote(quoteId: number): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {quoteId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($quoteId: ID!){
            deleteQuote(quoteId: $quoteId){
              id
            }
          }`;
      graphqlRequestHandler('deleteQuote', query, variables, headers)
        .then(() => resolve(true))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetSupportCustomers(): Promise<ISupportCustomer[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query {
            supplierGetLinkedCustomers{
              farmerAccepted
              lastMessage{
                id
                from{
                  id
                  name
                  surname
                  image
                }
                to{
                  id
                  name
                  surname
                  image
                }
                type
                message
                insertedOn
              }
              farmer{
                id
                name
                surname
                email
                phone
                image
                address
                userId
                farm{
                    id
                    name
                    sizeHectares
                    type
                    turnover
                    numberOfEmployees
                    province
                    latLong
                }
              }
            }
          }`;
      graphqlRequestHandler(
        'supplierGetLinkedCustomers',
        query,
        variables,
        headers,
      )
        .then((customers: ISupportCustomer[]) => {
          customers.forEach((customer) => {
            if (!customer.lastMessage) return;
            customer.lastMessage.date = new Date(
              // @ts-ignore
              parseInt(customer.lastMessage.insertedOn),
            );
          });
          resolve(customers);
        })
        .catch((error) => reject(error));
    });
  });
}

export async function apiMoveSupportCustomer(
  farmerId: string,
  newSupplierId: string,
): Promise<void> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {farmerId, newSupplierId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($farmerId: ID!, $newSupplierId: ID!){
            farmInputSupplierMoveCustomer(farmerId: $farmerId, newSupplierId: $newSupplierId){
              success
              message
            }
          }`;
      graphqlRequestHandler(
        'farmInputSupplierMoveCustomer',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => {
          if (response.success) resolve();
          else reject(response.message);
        })
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetSupportForms(
  farmerId: string,
): Promise<ICompletedSupportForm[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {farmerId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($farmerId: ID!){
            getSupplierFarmerFormChat(farmerId: $farmerId){
              id
              from{
                id
              }
              to{
                id
              }
              type
              message
              insertedOn
            }
          }`;
      graphqlRequestHandler(
        'getSupplierFarmerFormChat',
        query,
        variables,
        headers,
      )
        .then((response: any) => {
          const forms: ICompletedSupportForm[] = response.map((form: any) => {
            const messages: ISupportMessage[] = form.map((message: any) =>
              mapSupportMessageResponse(message),
            );
            return messages;
          });
          resolve(forms);
        })
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetSupportMessages(
  myUserId: string,
  customerUserId: string,
  limit?: number,
  desc?: boolean,
): Promise<ISupportMessage[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId: customerUserId, limit, desc};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($userId: ID!, $limit: Int, $desc: Boolean){
            getSupplierMessages(userId: $userId, limit: $limit, desc: $desc){
              id
              from{
                id
              }
              to{
                id
              }
              type
              message
              insertedOn
            }
          }`;
      graphqlRequestHandler('getSupplierMessages', query, variables, headers)
        .then((response: any) => {
          const messages: ISupportMessage[] = response.map((message: any) =>
            mapSupportMessageResponse(message),
          );
          resolve(messages);
        })
        .catch((error) => reject(error));
    });
  });
}

const mapSupportMessageResponse = (
  response: any,
): ISupportMessage & {farmer: IFarmer} => {
  return {
    ...response,
    ...response?.lastMessage,
    date: new Date(
      parseInt(response?.lastMessage?.insertedOn ?? response?.insertedOn),
    ),
  };
};

export async function apiSendSupportMessage(
  customerUserId: string,
  message: string,
  type: 'TEXT' | 'IMAGE',
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input: {id: customerUserId, type, message}};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: SupplierFarmerChatInput){
            sendSupplierMessage(input: $input){
              id
            }
          }`;
      graphqlRequestHandler('sendSupplierMessage', query, variables, headers)
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetUser(userId: string): Promise<IUser> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($userId: ID){
            user(userId: $userId){
              id
              name
              surname
              email
              phone
              address
              latLong
              image
              farmer{
                id
                name
                surname
                email
                phone
                image
                address
                farm{
                    id
                    name
                    sizeHectares
                    type
                    turnover
                    numberOfEmployees
                    province
                    latLong
                  fields{
                    id
                     coordinates{
                      lat
                      lng
                    }
                    risks{
                      analysisDate
                      ndviRiskLevel
                      moistureRiskLevel
                      clRiskLevel
                      averageRainFall
                      maxTemperature
                      minTemperature
                    }
                    info{
                      hectares
                      fieldName
                      variety
                      plantPopulation
                      irrigation
                      expectedYield
                      produce{
                        id
                        name
                      }
                    }
                  }
                     farmPolygons{
                    coordinates{
                      lat
                      lng
                    }
                  }
                }
              }
            }
          }`;
      graphqlRequestHandler('user', query, variables, headers)
        .then((user: IUser) => resolve(user))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSavePolygons(
  polygons: IPolygonInput,
  farmId: number,
): Promise<IGenericType> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {polygons, farmId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($farmId:ID!,$polygons:[PolygonInput]) {
            saveFarmPolygonSupplier(
             farmId:$farmId,polygons:$polygons
            ) {
              success
              message
            }
          }`;
      graphqlRequestHandler(
        'saveFarmPolygonSupplier',
        query,
        variables,
        headers,
      )
        .then((response: IGenericType) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUploadFile(
  file: File,
  fileKey: string,
  bucket: string = 'khula-farmer-profile-documents',
): Promise<string> {
  const form = new FormData();
  form.append('bucket', bucket);
  form.append('fileKey', fileKey);
  form.append('file', file);

  return fetch(FILE_API, {
    headers: {
      Authorization: await lshGETAUTH(),
      platform: 'WEB_SUPPLIER',
      requestSourceUserType: 'supplier',
    },
    method: 'POST',
    body: form,
  })
    .then((res) => res.json())
    .then((res) => res.url);
}

export async function apiCheckoutQuote(
  user: ISupplierUserProfile,
  quote: IFarmInputQuote,
  logisticsTypeId: IlogisticsTypeId,
  isVatExempt: boolean,
  logisticsCost: number,
  specialInstructions?: {
    contactPersonName?: string;
    contactPersonPhoneNumber?: string;
    deliveryInstructions?: string;
  },
): Promise<ICreateInvoiceResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const products: IInputQuoteProductInput[] = quote.lineItems.map((item) => ({
      id: item.product.id,
      stockCode: item.product.stockCode,
      price: item.price,
      quantity: item.quantity,
      logisticsType: logisticsTypeId,
    }));
    const deliveryAddress: IInputQuoteAddress = {
      address: quote.address,
      deportId: quote.depot.id,
      latitude: quote.latitude,
      longitude: quote.longitude,
    };
    const variables = {
      baskets: [
        {
          products,
          depotId: quote.depot.id,
          quoteId: quote.id,
          logisticsCost,
        },
      ],
      deliveryAddress,
      paymentType: 1,
      quoteId: quote.id,
      farmerId: quote.farmer.id,
      vatExempted: isVatExempt,
      specialInstructions,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $baskets:[buyInputBasket]!,
            $deliveryAddress:DeliveryAddressInput,
            $paymentType:ID,
            $quoteId:ID,
            $farmerId:ID,
            $vatExempted:Boolean,
            $specialInstructions:BuyInputsSpecialInstructions,
          ){
              buyInputProducts(
                baskets:$baskets,
                deliveryAddress:$deliveryAddress,
                paymentType:$paymentType,
                quoteId:$quoteId,
                farmerId:$farmerId,
                vatExempted:$vatExempted,
                specialInstructions:$specialInstructions,
              ){ 
                  success
                  message
                  references{
                    reference
                    invoice{
                      id
                    }
                  }
                  bundlerId
              }
          }`;
      graphqlRequestHandler('buyInputProducts', query, variables, headers)
        .then((response: any) => {
          if (response?.success)
            return resolve({
              ...response,
              reference: response.references[0].reference,
              invoiceId: response.references[0].invoice.id,
            });
          else return reject(response.message);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export type OnboardSupplierInput = {
  company: ISupplierCompanyProfile;
  companyPermissions: ISupplierCompanyPermissionsInput;
  depots: IDepot[];
  adminUser: ISupplierUserInput;
};

export async function apiOnboardSupplier(
  input: OnboardSupplierInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: OnboardInputSupplierInput!){
            onboardInputSupplier(input: $input){
              success
              message
            }
          }`;
      graphqlRequestHandler('onboardInputSupplier', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInputProductSubCategories(): Promise<
  IFarmInputProductSubCategory[]
> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            farmInputProductSubCategories{
              id
              code
              description
            }
          }`;
      graphqlRequestHandler(
        'farmInputProductSubCategories',
        query,
        variables,
        headers,
      )
        .then((categories: IFarmInputProductSubCategory[]) =>
          resolve(categories),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInputProductSubSubCategories(): Promise<
  IFarmInputProductSubSubCategory[]
> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            farmInputProductSubSubCategories{
              id
              name
              description
              subCategoryId
              code
            }
          }`;
      graphqlRequestHandler(
        'farmInputProductSubSubCategories',
        query,
        variables,
        headers,
      )
        .then((categories: IFarmInputProductSubSubCategory[]) =>
          resolve(categories),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetCompany(
  companyId: string,
): Promise<ISupplierCompanyProfile> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {companyId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($companyId: ID!){
            getSupplierCompany(companyId: $companyId){
              id
              name
              image
              location
              addressLine1
              addressLine2
              city
              province
              areaCode
              depotPriceList
              freeDeliveryOrderTotal
              marginPercentage
              bankId
              bankAccountTypeId
              bankAccountNumber
              bankBranchCode
            }
          }`;
      graphqlRequestHandler('getSupplierCompany', query, variables, headers)
        .then((company: ISupplierCompanyProfile) => resolve(company))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateCompany(
  company: ICompanyInput,
): Promise<ISupplierCompanyProfile> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {
      input: company,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: SupplierCompanyInput!){
            supplierCompanySave(input: $input){
              id
              name
              image
              location
              addressLine1
              addressLine2
              city
              province
              areaCode
              depotPriceList
              freeDeliveryOrderTotal
            }
          }`;
      graphqlRequestHandler('companySave', query, variables, headers)
        .then((company: ISupplierCompanyProfile) => resolve(company))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdatePassword(
  oldPassword: string,
  newPassword: string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {oldPassword, newPassword};
      const query = `
          mutation variables($oldPassword: String!, $newPassword: String!){
              farmInputSupplierUpdatePassword(oldPassword: $oldPassword, newPassword: $newPassword){
                  success
                  message
              }
          }`;
      graphqlRequestHandler(
        'farmInputSupplierUpdatePassword',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetProductDepotInfo(args: {
  ids?: string[];
  productIds?: string[];
  depotIds?: string[];
}): Promise<IFarmInputProductDepotInfo[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = args;
      const query = `
          query variables($productIds: [ID!], $depotIds: [ID!]){
              farmInputProductDepotInfo(productIds: $productIds, depotIds: $depotIds){
                  id
                  isActive
                  depotId
                  depot{
                    id
                    name
                  }
                  productId
                  stockOnHand 
                  minOrderQuantityFreeDelivery
                  minOrderQuantity
                  price
                  costPrice
              }
          }`;
      graphqlRequestHandler(
        'farmInputProductDepotInfo',
        query,
        variables,
        headers,
      )
        .then((response: IFarmInputProductDepotInfo[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSaveProductDepotInfo(
  inputs: IFarmInputProductDepotInfoInput[],
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    return new Promise((resolve, reject) => {
      const variables = {inputs};
      const query = `
          mutation variables($inputs: [FarmInputProductDepotInfoInput!]!){
              farmInputProductDepotInfoBulkSave(inputs: $inputs)
          }`;
      graphqlRequestHandler(
        'farmInputProductDepotInfoBulkSave',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetProvinces(): Promise<IProvince[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            provinces{
              id
              name
            }
          }`;
      graphqlRequestHandler('provinces', query, variables, headers)
        .then((provinces: IProvince[]) => resolve(provinces))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetBugs(): Promise<IBug[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            getAllInputBugs{
              id
              name
            }
          }`;
      graphqlRequestHandler('getAllInputBugs', query, variables, headers)
        .then((provinces: IBug[]) => resolve(provinces))
        .catch((error) => reject(error));
    });
  });
}

export async function apiCreateProductPromotion(
  promotion: IProductPromoteInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = promotion;
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $promotionalValue: Float!
            $promotionalStartDate: String!
            $promotionalEndDate: String!
            $inputProductId: ID!
            $depots: [ID!]
          ){
            createProductPromotion(
              promotionalValue: $promotionalValue
              promotionalStartDate: $promotionalStartDate
              promotionalEndDate: $promotionalEndDate
              inputProductId: $inputProductId
              depots: $depots
            ){
              success
              message
            }
          }`;
      graphqlRequestHandler('createProductPromotion', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiCancelProductPromotion(
  productIds: number[],
  depotsIds: number[],
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {
      inputProductId: productIds,
      depots: depotsIds,
    };
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $inputProductId: [ID!]
            $depots: [ID!]
          ){
            deactivatePromotion(
              inputProductId: $inputProductId
              depots: $depots
            ){
              success
              message
            }
          }`;
      graphqlRequestHandler('deactivatePromotion', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetSupplierPermissions(
  userId?: number | string,
): Promise<ISupplierUserPermission[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables(
            $userId: ID
            $limit: Int
            $offset: Int
          ){
            farmInputSupplierPermissions(
              userId: $userId
              limit: $limit
              offset: $offset
            ){
              id
              name
              description
            }
          }`;
      graphqlRequestHandler(
        'farmInputSupplierPermissions',
        query,
        variables,
        headers,
      )
        .then((response: ISupplierUserPermission[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateSupplierPermissions(
  userId: number | string,
  permissionIds: (number | string)[],
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId, permissionIds};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $userId: ID!
            $permissionIds: [ID!]!
          ){
            FarmInputSupplierPermissionsSave(
              userId: $userId
              permissionIds: $permissionIds
            )
          }`;
      graphqlRequestHandler(
        'farmInputSupplierPermissions',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetQuoteSupportingDocuments(
  quoteId: number | string,
): Promise<ISupportingDocument[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {quoteId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables(
            $quoteId: ID!
          ){
            farmInputQuoteSupportingDocuments(
              quoteId: $quoteId
            ){
              id
              quoteId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputQuoteSupportingDocuments',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSaveQuoteSupportingDocument(
  input: IQuoteSupportingDocumentInput,
): Promise<ISupportingDocument> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $input: QuoteSupportingDocumentInput!
          ){
            farmInputQuoteSupportingDocumentSave(
              input: $input
            ){
              id
              quoteId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputQuoteSupportingDocumentSave',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiDeleteQuoteSupportingDocument(
  documentId: number | string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id: documentId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $id: ID!
          ){
            farmInputQuoteSupportingDocumentDelete(id: $id)
          }`;
      graphqlRequestHandler(
        'farmInputQuoteSupportingDocumentDelete',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInvoiceSupportingDocuments(
  invoiceId: number | string,
): Promise<ISupportingDocument[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {invoiceId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables(
            $invoiceId: ID!
          ){
            farmInputInvoiceSupportingDocuments(
              invoiceId: $invoiceId
            ){
              id
              invoiceId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputInvoiceSupportingDocuments',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSaveInvoiceSupportingDocument(
  input: IInvoiceSupportingDocumentInput,
): Promise<ISupportingDocument> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $input: InvoiceSupportingDocumentInput!
          ){
            farmInputInvoiceSupportingDocumentSave(
              input: $input
            ){
              id
              invoiceId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputInvoiceSupportingDocumentSave',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiDeleteInvoiceSupportingDocument(
  documentId: number | string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id: documentId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $id: ID!
          ){
            farmInputInvoiceSupportingDocumentDelete(id: $id)
          }`;
      graphqlRequestHandler(
        'farmInputInvoiceSupportingDocumentDelete',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}
export async function apiCalculateDeliveryCost(
  startLocation: IDeliveryLocationInput,
  endLocation: IDeliveryLocationInput,
  products: IDeliveryProductInput[],
): Promise<IDeliveryCost> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {startLocation, endLocation, products};
    return new Promise((resolve, reject) => {
      const query = `
          query variables(
            $startLocation: DeliveryLocationInput!, 
            $endLocation: DeliveryLocationInput!, 
            $products: [DeliveryProductInput!]!
          ){
            calculateDeliveryCost(
              startLocation: $startLocation, 
              endLocation: $endLocation, 
              products: $products,
            ){
              success
              message
              totalDeliveryCost
              originalTotalDeliveryCost
            }
          }`;
      graphqlRequestHandler('calculateDeliveryCost', query, variables, headers)
        .then((response: IDeliveryCost) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiFarmerCreate(
  input: IFarmerSignUpInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then(() => {
    const headers = {};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: signUpInput!){
                signUp(input: $input) {
                    success
                    message
                }
            }`;
      graphqlRequestHandler('signUp', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiFarmerInvite(
  emails: string[],
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {emails};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($emails: [String!]!){
              supplierFarmerInvitation(emails: $emails) {
                message
                success
              }
          }`;
      graphqlRequestHandler(
        'supplierFarmerInvitation',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetFarmer(email: string): Promise<IFarmer> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {email};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($email: String){
              farmerByEmail(email: $email) {
                  id
                  name
                  surname
                  email
                  phone
                  image
                  address
                  userId
                  farm{
                  
                  
                  fields{
                            soilData{
                            soilType
                            P
                            K
                            Ca
                            Mg
                            Na
                            pH
                            cations
                            anions
                            exchangeableAcidity
                          }
                           id
                           coordinates{
                            lat
                            lng
                          }
                          risks{
                            analysisDate
                            ndviRiskLevel
                            moistureRiskLevel
                            clRiskLevel
                            averageRainFall
                            maxTemperature
                            minTemperature
                          }
                        info{
                          hectares
                          fieldName
                          variety
                          plantPopulation
                          irrigation
                          expectedYield
                          produce{
                            id
                            name
                          }
                        }
                  }
                  
                      id
                      name
                      sizeHectares
                      type
                      turnover
                      numberOfEmployees
                      province
                        farmPolygons{
                    
                      soilData{
                        soilType
                        P
                        K
                        Ca
                        Mg
                        Na
                        pH
                        cations
                        anions
                        exchangeableAcidity

                      }
                    }
                  }
              }
            }`;
      graphqlRequestHandler('farmerByEmail', query, variables, headers)
        .then((response: IFarmer) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiFarmerExists(email: string): Promise<IFarmer> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {email};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($email: String){
              farmerByEmail(email: $email) {
                  id
                  name
                  surname
                  email
                  phone
                  image
                  address
                  userId
                  farm{
                    id
                    name
                  }
              }
            }`;
      graphqlRequestHandler('farmerByEmail', query, variables, headers)
        .then((response: IFarmer) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateFarmerAddress(
  farmerId: number | string,
  addressInput: IFarmerAddressInput,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {farmerId, addressInput};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($farmerId: ID, $addressInput: FarmerAddressInput!){
              farmerUpdateAddress(farmerId: $farmerId, addressInput: $addressInput) {
                  success
                  message
              }
            }`;
      graphqlRequestHandler('farmerUpdateAddress', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetPurchaseOrders(
  limit?: number,
): Promise<IFarmInputPurchaseOrder[]> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {limit};
    return new Promise((resolve, reject) => {
      const query = `
                query variables($limit: Int){
                    farmInputPurchaseOrders(limit: $limit){
                        id
                        createdDate
                        updatedDate
                        documentUrl
                        gpayReceiptNo
                        gpayWithdrawDate
                        trackingReference
                        expectedPaymentDate
                        gpayWithdrawUser{
                          id
                          name
                          surname
                        }
                        statusUpdates{
                            id
                            date
                            status{
                                id
                                name
                            }
                            user{
                                name
                                surname
                            }
                        }
                        invoice{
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
                            deliveryType
                            logisticsCost
                            vatExempt
                            orders{
                                id
                                quantity
                                price
                                isDelivered
                                dueDate
                                logisticsType
                                logisticsTypeName
                                product{
                                    id
                                    name
                                    category
                                    stockCode
                                    size
                                    price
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
                                address
                                farm{
                                    id
                                    name
                                    sizeHectares
                                    type
                                    turnover
                                    numberOfEmployees
                                    province
                                    latLong
                                }
                            }
                            depot{
                                name
                                mainSupplier{
                                    name
                                }
                            }
                        }
                    } 
                }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrders',
        query,
        variables,
        headers,
      )
        .then((purchaseOrders: IFarmInputPurchaseOrder[]) => {
          resolve(purchaseOrders);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetPurchaseOrder(input: {
  id?: number;
  invoiceId?: number;
}): Promise<IFarmInputPurchaseOrder> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = input;
    return new Promise((resolve, reject) => {
      const query = `
                query variables($id: ID, $invoiceId: ID){
                    farmInputPurchaseOrder(id: $id, invoiceId: $invoiceId){
                        id
                        createdDate
                        updatedDate
                        documentUrl
                        gpayReceiptNo
                        gpayWithdrawDate
                        trackingReference
                        expectedPaymentDate
                        gpayWithdrawUser{
                          id
                          name
                          surname
                        }
                        statusUpdates{
                            id
                            date
                            status{
                                id
                                name
                            }
                            user{
                                name
                                surname
                            }
                        }
                        invoice{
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
                            deliveryType
                            logisticsCost
                            vatExempt
                            orders{
                                id
                                quantity
                                price
                                isDelivered
                                dueDate
                                logisticsType
                                logisticsTypeName
                                product{
                                    id
                                    name
                                    category
                                    stockCode
                                    size
                                    price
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
                                address
                                farm{
                                    id
                                    name
                                    sizeHectares
                                    type
                                    turnover
                                    numberOfEmployees
                                    province
                                    latLong
                                }
                            }
                            depot{
                                name
                                mainSupplier{
                                    name
                                }
                            }
                        }
                    } 
                }`;
      graphqlRequestHandler('farmInputPurchaseOrder', query, variables, headers)
        .then((purchaseOrder: IFarmInputPurchaseOrder) => {
          resolve(purchaseOrder);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiUpdatePurchaseOrderStatus(
  id: number,
  statusId: number,
): Promise<IFarmInputPurchaseOrder> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {id, statusId};
    return new Promise((resolve, reject) => {
      const query = `
                mutation variables($id: ID!, $statusId: ID!){
                    farmInputPurchaseOrderUpdateStatus(id: $id, statusId: $statusId){
                        id
                        createdDate
                        updatedDate
                        documentUrl
                        gpayReceiptNo
                        gpayWithdrawDate
                        trackingReference
                        expectedPaymentDate
                        gpayWithdrawUser{
                          id
                          name
                          surname
                        }
                        statusUpdates{
                            id
                            date
                            status{
                                id
                                name
                            }
                            user{
                                name
                                surname
                            }
                        }
                        invoice{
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
                            deliveryType
                            logisticsCost
                            vatExempt
                            orders{
                                id
                                quantity
                                price
                                isDelivered
                                dueDate
                                logisticsType
                                logisticsTypeName
                                product{
                                    id
                                    name
                                    category
                                    stockCode
                                    size
                                    price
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
                                address
                                farm{
                                    id
                                    name
                                    sizeHectares
                                    type
                                    turnover
                                    numberOfEmployees
                                    province
                                    latLong
                                }
                            }
                            depot{
                                name
                                mainSupplier{
                                    name
                                }
                            }
                        }
                    } 
                }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderUpdateStatus',
        query,
        variables,
        headers,
      )
        .then((purchaseOrder: IFarmInputPurchaseOrder) => {
          resolve(purchaseOrder);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiSavePurchaseOrder(input: {
  id?: number;
  invoiceId?: number;
  trackingReference?: string;
  expectedPaymentDate?: Date;
}): Promise<IFarmInputPurchaseOrder> {
  return lshGETAUTH().then((data) => {
    const headers = {
      Authorization: data,
    };
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
                mutation variables($input: FarmInputPurchaseOrderInput!){
                    farmInputPurchaseOrderSave(input: $input){
                        id
                        createdDate
                        updatedDate
                        documentUrl
                        gpayReceiptNo
                        gpayWithdrawDate
                        trackingReference
                        expectedPaymentDate
                        gpayWithdrawUser{
                          id
                          name
                          surname
                        }
                        statusUpdates{
                            id
                            date
                            status{
                                id
                                name
                            }
                            user{
                                name
                                surname
                            }
                        }
                        invoice{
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
                            deliveryType
                            vatExempt
                            logisticsCost
                            orders{
                                id
                                quantity
                                price
                                isDelivered
                                dueDate
                                logisticsType
                                logisticsTypeName
                                product{
                                    id
                                    name
                                    category
                                    stockCode
                                    size
                                    price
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
                                address
                                farm{
                                    id
                                    name
                                    sizeHectares
                                    type
                                    turnover
                                    numberOfEmployees
                                    province
                                    latLong
                                }
                            }
                            depot{
                                name
                                mainSupplier{
                                    name
                                }
                            }
                        }
                    } 
                }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderSave',
        query,
        variables,
        headers,
      )
        .then((purchaseOrder: IFarmInputPurchaseOrder) => {
          resolve(purchaseOrder);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetPurchaseOrderStatuses(): Promise<IGenericType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            farmInputPurchaseOrderStatuses{
              id
              name
            }
          }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderStatuses',
        query,
        variables,
        headers,
      )
        .then((purchaseOrderStatuses: IGenericType[]) =>
          resolve(purchaseOrderStatuses),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetBankTypes(): Promise<IGenericType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
              getBankTypes{
                  id
                  name
              }
            }`;
      graphqlRequestHandler('getBankTypes', query, variables, headers)
        .then((response: IGenericType[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetBankAccountTypes(): Promise<IGenericType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
              getBankAccountTypes{
                  id
                  name
              }
            }`;
      graphqlRequestHandler('getBankAccountTypes', query, variables, headers)
        .then((response: IGenericType[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetWalletStatement(
  user: ISupplierUserProfile,
  startDate: Date,
  endDate: Date,
): Promise<IWalletStatement> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {
      companyId: user.company!.id,
      period: {startDate, endDate},
    };
    return new Promise((resolve, reject) => {
      const query = `
          query variables($companyId: ID, $period: StatementPeriodInput){
              getClientWalletAccountStatement(companyId: $companyId, period: $period) {
                  accountNumber
                  fromDate
                  toDate
                  AccountBalance
                  OutstandingRequisitions
                  AvailableBalance
                  Statement {
                      TransactionDate
                      SyncDate
                      Description
                      Reference
                      SupplierBankReference
                      Amount
                      inputsPurchaseOrder {
                          id
                          gpayReceiptNo
                          gpayWithdrawDate
                          gpayWithdrawUser {
                              id
                              name
                              surname
                          }
                          expectedPaymentDate
                      }
                  }
              }
          }`;
      graphqlRequestHandler(
        'getClientWalletAccountStatement',
        query,
        variables,
        headers,
      )
        .then((response) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiCreateWallet(): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          mutation{
              createSupplierGpayWallet{
                  success
                  message
              }
          }`;
      graphqlRequestHandler(
        'createSupplierGpayWallet',
        query,
        variables,
        headers,
      )
        .then((response) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiWalletWithdraw(
  pin: string,
  purchaseOrderId: number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {pin, purchaseOrderId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($pin: String!, $purchaseOrderId: ID!){
              supplierWithdraw(pin: $pin, purchaseOrderId: $purchaseOrderId){
                  success
                  message
              }
          }`;
      graphqlRequestHandler('supplierWithdraw', query, variables, headers)
        .then((response) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUserHasWalletPinCode(
  userId: string,
): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($userId: ID){
            user(userId: $userId){
              id
              hasPin
            }
          }`;
      graphqlRequestHandler('user', query, variables, headers)
        .then((user: IUser) => resolve(user.hasPin))
        .catch((error) => reject(error));
    });
  });
}

export async function apiConfirmUserPassword(
  password: string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {password};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($password: String!){
            assertUserPassword(password: $password){
              success
              message
            }
          }`;
      graphqlRequestHandler('assertUserPassword', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateWalletPin(
  pinCode: string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input: {pinCode}};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: userInput){
            updateUserAttribute(input: $input){
              success
              message
            }
          }`;
      graphqlRequestHandler('updateUserAttribute', query, variables, headers)
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGpayWalletTransfer(
  purchaseOrderId: number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {purchaseOrderId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($purchaseOrderId: ID!){
            performInputsPurchaseOrderGpayPayment(purchaseOrderId: $purchaseOrderId){
              success
              message
            }
          }`;
      graphqlRequestHandler(
        'performInputsPurchaseOrderGpayPayment',
        query,
        variables,
        headers,
      )
        .then((response: IGenericResponse) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetPurchaseOrderSupportingDocuments(
  purchaseOrderId: number | string,
): Promise<ISupportingDocument[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {purchaseOrderId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables(
            $purchaseOrderId: ID!
          ){
            farmInputPurchaseOrderSupportingDocuments(
              purchaseOrderId: $purchaseOrderId
            ){
              id
              purchaseOrderId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderSupportingDocuments',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiSavePurchaseOrderSupportingDocument(
  input: IPurchaseOrderSupportingDocumentInput,
): Promise<ISupportingDocument> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $input: PurchaseOrderSupportingDocumentInput!
          ){
            farmInputPurchaseOrderSupportingDocumentSave(
              input: $input
            ){
              id
              purchaseOrderId
              title
              url
              createdDate
            }
          }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderSupportingDocumentSave',
        query,
        variables,
        headers,
      )
        .then((response: ISupportingDocument) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiDeletePurchaseOrderSupportingDocument(
  documentId: number | string,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id: documentId};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables(
            $id: ID!
          ){
            farmInputPurchaseOrderSupportingDocumentDelete(id: $id)
          }`;
      graphqlRequestHandler(
        'farmInputPurchaseOrderSupportingDocumentDelete',
        query,
        variables,
        headers,
      )
        .then(() => resolve({success: true}))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInvoiceBundles(
  limit?: number,
): Promise<IInvoiceBundle[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {limit};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($limit: Int){
              farmInputBundledInvoices(limit: $limit){
                  id
                  insertedOn
                  updatedOn
                  total
                  outstanding
                  allInvoicesPaid
                  invoices{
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
                      deliveryType
                      vatExempt
                      depot{
                          name
                          mainSupplier{
                              name
                          }
                      }
                      farmer{
                          id
                          name
                          surname
                          email
                          phone
                          image
                          address
                          farm{
                              id
                              name
                              sizeHectares
                              type
                              turnover
                              numberOfEmployees
                              province
                              latLong
                          }
                      }
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputBundledInvoices',
        query,
        variables,
        headers,
      )
        .then((invoiceBundles: IInvoiceBundle[]) => {
          resolve(invoiceBundles);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetInvoiceBundle(id: number): Promise<IInvoiceBundle> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($id: ID){
              farmInputBundledInvoice(id: $id){
                  id
                  insertedOn
                  updatedOn
                  total
                  outstanding
                  allInvoicesPaid
                  invoices{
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
                      deliveryType
                      vatExempt
                      depot{
                          name
                          mainSupplier{
                              name
                          }
                      }
                      farmer{
                          id
                          name
                          surname
                          email
                          phone
                          image
                          address
                          farm{
                              id
                              name
                              sizeHectares
                              type
                              turnover
                              numberOfEmployees
                              province
                              latLong
                          }
                      }
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputBundledInvoice',
        query,
        variables,
        headers,
      )
        .then((invoiceBundle: IInvoiceBundle) => {
          resolve(invoiceBundle);
        })
        .catch((error) => {
          reject(error);
        });
    });
  });
}

export async function apiGetCreditNoteByInvoice(
  invoiceId: number | string,
): Promise<IFarmInputCreditNote | null> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {invoiceId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($invoiceId: ID!){
              farmInputCreditNoteByInvoice(invoiceId: $invoiceId){
                  id
                  insertedDate
                  updatedDate
                  invoiceId
                  documentUrl
                  lineItems{
                    id
                    creditNoteId
                    orderId
                    quantity
                    price
                    order{
                      id
                      price
                      quantity
                      product{
                        name
                      }
                    }
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputCreditNoteByInvoice',
        query,
        variables,
        headers,
      )
        .then((creditNote: IFarmInputCreditNote) => resolve(creditNote))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateCreditNote(
  invoiceId: number | string,
  lineItems: IFarmInputCreditNoteLineItemInput[],
): Promise<IFarmInputCreditNote> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input: {invoiceId, lineItems}};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: FarmInputCreditNoteInput!){
              farmInputCreditNoteSave(input: $input){
                  id
                  insertedDate
                  updatedDate
                  invoiceId
                  lineItems{
                    id
                    creditNoteId
                    orderId
                    quantity
                    price
                    order{
                      id
                      price
                      quantity
                      product{
                        name
                      }
                    }
                  }
              } 
          }`;
      graphqlRequestHandler(
        'farmInputCreditNoteSave',
        query,
        variables,
        headers,
      )
        .then((creditNote: IFarmInputCreditNote) => resolve(creditNote))
        .catch((error) => reject(error));
    });
  });
}

export async function apiDeleteCreditNoteLineItem(
  id: number | string,
): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($id: ID!){
              farmInputCreditNoteLineItemDelete(id: $id)
          }`;
      graphqlRequestHandler(
        'farmInputCreditNoteLineItemDelete',
        query,
        variables,
        headers,
      )
        .then((deleted: boolean) => resolve(deleted))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateCreditNoteLineItems(
  input: IFarmInputCreditNoteLineItemInput[],
): Promise<IFarmInputCreditNoteLineItem[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {input};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($input: [FarmInputCreditNoteLineItemInput!]!){
              farmInputCreditNoteLineItemSaveAll(input: $input){
                  id
                  creditNoteId
                  orderId
                  quantity
                  price
                  order{
                      id
                      price
                      quantity
                      product{
                          name
                      }
                  }
              }
          }`;
      graphqlRequestHandler(
        'farmInputCreditNoteLineItemSaveAll',
        query,
        variables,
        headers,
      )
        .then((lineItems: IFarmInputCreditNoteLineItem[]) => resolve(lineItems))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGenerateCreditNotePdf(
  id: number | string,
): Promise<IFarmInputCreditNote> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          mutation variables($id: ID!){
              farmInputCreditNoteGeneratePdf(id: $id){
                  id
                  insertedDate
                  updatedDate
                  invoiceId
                  lineItems{
                    id
                    creditNoteId
                    orderId
                    quantity
                    price
                    order{
                      id
                      price
                      quantity
                      product{
                        name
                      }
                    }
                  }
              }
          }`;
      graphqlRequestHandler(
        'farmInputCreditNoteGeneratePdf',
        query,
        variables,
        headers,
      )
        .then((creditNote: IFarmInputCreditNote) => resolve(creditNote))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInputPrograms(
  limit?: number,
  offset?: number,
): Promise<IFarmInputProgram[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {limit, offset};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($limit: Int, $offset: Int){
            farmInputPrograms(limit: $limit, offset: $offset){
              id
              createdDate
              updatedDate
              active
              farmerId
              fundingApplication{
              id
              applyingUser{
              id
              externalId
              }
              user{
              id
              }
              progress
              fundingAsk{
              fundingRequestCosts{
              id
              label
              cost
              }
              }
            }
              farmer{
                id
                userId
                name
                surname
                farm{
                  id
                   farmName
                }
               }
              produceId
              produce{
                id
                name
              }
              type
              status
              hectares
              lines{
                id
                programId
                productId
                product{
                  id
                  name
                  price
                }
                when
                quantity
                PHI
                applicationRate
                applicationUnit
                applicationType
                applicationTypePerHectare
                comment
              }
            }
          }`;
      graphqlRequestHandler('farmInputPrograms', query, variables, headers)
        .then((programs: IFarmInputProgram[]) => resolve(programs))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetInputProgram(
  id: number | string,
): Promise<IFarmInputProgram> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($id: ID!){
            farmInputProgram(id: $id){
              id
              createdDate
              updatedDate
              active
              farmerId
              farmer{
                id
                name
                surname
              }
              produceId
              produce{
                id
                name
              }
              type
              status
              hectares
              lines{
                id
                programId
                productId
                price
                product{
                  id
                  name
                }
                when
                quantity
                PHI
                applicationRate
                applicationUnit
                applicationType
                applicationTypePerHectare
                comment
              }
            }
          }`;
      graphqlRequestHandler('farmInputProgram', query, variables, headers)
        .then((program: IFarmInputProgram) => resolve(program))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetProduce(
  ids?: (number | string)[],
): Promise<IProduce[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {produceIds: ids};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($produceIds: [ID]){
            getAllProduce(produceIds: $produceIds){
              id
              name
              variety{
                id
                name
              }
            }
          }`;
      graphqlRequestHandler('getAllProduce', query, variables, headers)
        .then((allProduce: IProduce[]) => resolve(allProduce))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetAllFdApplications(): Promise<IFdApplicationType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query{
            getAllFDApplications{
              id
              createdAt
              applicationState
              completedSections
              incompleteSections
              completedSectionsPercentage
              applyingUser{
                id
                name
                surname
                email
                phoneNumber
                creditScore
              }
              company{
                id
                name
              }
              farm{
                id
                name
                numberOfLeasedHectares
                ownedHectares
                irrigatedHectares
                drylandHectares
                province
              }
              progress
              createdAt
              completed
              farmAsset{
                id
              }
              fundingAsk{
                fundingRequestCosts{
                  id
                  label
                  cost
                }
              }
              productionPlans{
                id
                crop{
                  id
                  name
                }
              }
              applicationOwnerships{
                id
                owner{
                  id
                  name
                  surname
                  pictureUrl
                }
                ownerId
                reportingTo{
                  id
                  name
                  surname
                  pictureUrl
                }
                reportingToId
                notes
                state
                createdAt
                updatedAt
              }
            }
          }`;
      graphqlRequestHandler('getAllFDApplications', query, variables, headers)
        .then((applications: IFdApplicationType[]) => resolve(applications))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetFdApplication(
  id: number | string,
): Promise<IFdApplicationType | null> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($id: Float!){
            getFDApplicationById(id: $id){
              id
              createdAt
              applicationState
              completedSections
              incompleteSections
              completedDocTypesPercentage
              incompleteDocTypes
              completedSectionsPercentage
              applyingUser{
                id
                name
                surname
                email
                phoneNumber
                creditScore
                externalId
                idNumber
              }
              company{
                id
                name
              }
              farm{
                id
                name
                description
                numberOfLeasedHectares
                ownedHectares
                irrigatedHectares
                drylandHectares
                address
                waterRights
                fullTimeFarming
                leaseEndDate
                shortTermGoals
                longTermGoals
                averageRainfall
                landComposition
                workforceNumber
                workerTrust
                employmentBeforeAndAfter
                province
              }
              progress
              createdAt
              completed
              farmAsset{
                id
              }
              fundingAsk{
                fundingRequestCosts{
                  id
                  label
                  cost
                }
                notes
              }
              productionPlans{
                id
                crop{
                  id
                  name
                }
                numberOfHectares
                estimatedYield
                estimatedPrice
                plantingDate
                irrigation
                plantPopulation
                notes
                areaOfDryLand
                areaUnderIrrigation
              }
              team{
                id
                name
                farmTeamRole{
                  id
                  name
                  description
                }
              }
              customers{
                id
                crop{
                  id
                  name
                }
                customer{
                  id
                  name
                }
              }
              suppliers{
                id
                supplierList{
                  id
                  name
                  products{
                    id
                    name
                  }
                }
              }
              farmRisk{
                id
                risk{
                  id
                  name
                }
                problem
                mitigation
              }
              financialPerformance{
                id
                year
                revenue
                expenses
                operatingCosts
                profit
                notes
              }
              productionCosts{
                id
                crop{
                  id
                  name
                }
                plantingDate
                year
                seed
                fertiliser
                chemical
                numberOfHectares
                notes
              }
              operatingCosts{
                id
                year
                monthlyCosts
                notes
                expense{
                  id
                  name
                }
                liability{
                  id
                  name
                }
              }
              assets{
                id
                description
                model
                make
                year
                value
                condition
                pricePerUnit
                capacity
                assetType
                farm{
                  id
                }
                assetListItem{
                  id
                  name
                  assetCategory        
                }
              }
              liabilities{
                id
                lender
                creditLimitAmount
                currentBalanceLimit
                monthlyInstallmentAmount
                inArrears
                liabilityAccountType{
                  id
                  name
                }
              }
              applicationDocuments{
                id
                documentType
                filePath
              }
              productionHistory{
                id
                crop{
                  id
                  name
                }
                year
                numberOfHectaresFarmed
                yieldPerHectare
                notes
                farm{
                  id
                }
              }
            }
          }`;
      graphqlRequestHandler('getFDApplicationById', query, variables, headers)
        .then((applications: IFdApplicationType) => resolve(applications))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetUserFdApplications(
  externalUserId: number | string,
): Promise<IFdApplicationType[] | null> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {externalUserId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($externalUserId: ID!){
            getFDApplicationsByExternalUser(externalUserId: $externalUserId){
              id
              createdAt
              applicationState
              fundingAsk{
              fundingRequestCosts{
                  id
                  label
                  cost
                }
              }
            }
          }`;
      graphqlRequestHandler(
        'getFDApplicationsByExternalUser',
        query,
        variables,
        headers,
      )
        .then((applications: IFdApplicationType[]) => resolve(applications))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetFdGetUser(
  id: number | string,
): Promise<IFdUser | null> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($id: Float!){
            FDGetUserById(id: $id){
              id
              name
              surname
              email
              phoneNumber
              creditScore
              company{
                id
                name
              }
              farm{
                id
                name
                numberOfLeasedHectares
                ownedHectares
                irrigatedHectares
                drylandHectares
              }
            }
          }`;
      graphqlRequestHandler('FDGetUserById', query, variables, headers)
        .then((user: IFdUser) => resolve(user || null))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetUserTraderApplications(
  userId: number | string,
): Promise<ITraderApplication[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId};
    return new Promise((resolve, reject) => {
      const query = `
          query variables($userId: ID!){
            getUserTraderApplications(userId: $userId){
              id
              tradeType
              company{
                id
                name
                tradingName
                vatNumber
                taxNumber
                addressLine1
                addressLine2
                city
                province
                bank{
                  id
                  name
                }
                bankAccountType{
                  id
                  name
                }
                bankBranchCode
                bankAccountNumber
              }
              farmer{
              farm{
              beeScore
              }
              }
              forms{
                id
                name
                sections{
                  id
                  name
                  fields{
                    id
                    __typename
                    ... on TradingFormText{
                      title
                    }
                    ... on TradingFormTextInput{
                      title
                      value
                    }
                  }
                }
              }
            }
          }`;
      graphqlRequestHandler(
        'getUserTraderApplications',
        query,
        variables,
        headers,
      )
        .then((applications: ITraderApplication[]) => resolve(applications))
        .catch((error) => reject(error));
    });
  });
}

export async function apiFarmerLinkedAccounts(
  farmerId: string,
): Promise<ILinkedGpayAccount[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    // Provide farmerId as a variable
    const variables = {farmerId};

    // Include ($farmerId: ID!) in the query signature
    // Then pass farmerId into getFarmerInputsLinkedAccounts(farmerId: $farmerId)
    const query = `
      query getFarmerInputsLinkedAccounts($farmerId: ID!) {
        getFarmerInputsLinkedAccounts(farmerId: $farmerId) {
          id
          company {
            id
            name
            image
          }
          accounts {
            id
            accountType
            accountName
            AccountBalance
            AvailableBalance
            withdrawable
            accountNumber
          }
          withdrawableAmounts {
            id
            transactionName
            amount
            availableBalance
            withdrawalRequests {
              id
              transactionName
              amount
              approved
            }
          }
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getFarmerInputsLinkedAccounts',
        query,
        variables,
        headers,
      )
        .then((response: any) => {
          // Adjust based on how your handler returns data:
          // e.g. if response = { data: { getFarmerInputsLinkedAccounts: ... } }
          // you might do:
          // resolve(response.data.getFarmerInputsLinkedAccounts);

          resolve(response);
        })
        .catch((error: any) => reject(error));
    });
  });
}

export async function apiGetAccountRestrictions(id: string): Promise<any[]> {
  // The id param is your account ID (string or number). We'll cast to string if needed
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    // Same query from your RN code, but updated for the web environment
    const query = `
      query getAccountRestrictions($id: ID!) {
        getAccountRestrictions(id: $id) {
          id
          subCategory {
            id
            name
            image
          }
          restictionAmount
        }
      }
    `;

    const variables = {id}; // pass the ID as a GraphQL variable

    return new Promise((resolve, reject) => {
      graphqlRequestHandler('getAccountRestrictions', query, variables, headers)
        .then((response: any) => {
          // Depending on how your graphqlRequestHandler is structured,
          // you might need to do response.data.getAccountRestrictions:
          // E.g. if response = { data: { getAccountRestrictions: [...] } }
          if (response?.data?.getAccountRestrictions) {
            resolve(response.data.getAccountRestrictions);
          } else {
            // Or if the entire data is returned directly, just do resolve(response)
            resolve(response);
          }
        })
        .catch((error: any) => {
          reject(error);
        });
    });
  });
}

export async function apiGetAccountStatement(
  gpayId: string,
  accountType: EGPAY_ACCOUNT_TYPE,
  startDate?: string,
  endDate?: string,
): Promise<IGpayAccount> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const query = `
      query getFarmerInputsWalletAccountStatement
      ($gpayId: ID, $period: StatementPeriodInput, $accountType: ACCOUNT_TYPE) {
        getFarmerInputsWalletAccountStatement(gpayId: $gpayId, period: $period, accountType: $accountType) {
          accountName
          AccountBalance
          AvailableBalance
          Statement {
            TransactionDate
            SyncDate
            Description
            Reference
            SupplierBankReference
            Amount
            InvoiceNumber
          }
        }
      }
    `;

    // GraphQL variables
    const variables = {
      gpayId,
      accountType,
      period: {
        startDate: startDate,
        endDate: endDate,
      },
    };

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getFarmerInputsWalletAccountStatement',
        query,
        variables,
        headers,
      )
        .then((response: any) => {
          if (response?.data?.getFarmerInputsWalletAccountStatement) {
            resolve(response.data.getFarmerInputsWalletAccountStatement);
          } else {
            resolve(response);
          }
        })
        .catch((error: any) => reject(error));
    });
  });
}

export async function apiCreateAccountRestriction(
  accountId: string,
  categoryId: string,
  amount: number,
): Promise<{success: boolean; message: string}> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const mutation = `
      mutation createAccountRestriction($accountId: ID!, $categoryId: ID!, $amount: Float!) {
        createAccountRestriction(accountId: $accountId, categoryId: $categoryId, amount: $amount) {
          success
          message
        }
      }
    `;

    // GraphQL variables
    const variables = {
      accountId,
      categoryId,
      amount,
    };

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'createAccountRestriction',
        mutation,
        variables,
        headers,
      )
        .then((response: any) => {
          if (response?.data?.createAccountRestriction) {
            // e.g. { success: true, message: "Restriction created" }
            resolve(response.data.createAccountRestriction);
          } else {
            // fallback if something unexpected
            resolve(response);
          }
        })
        .catch((error: any) => reject(error));
    });
  });
}

export async function apiGetFdCrops(): Promise<IFdCrop[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
          query {
            getAllFDCrops{
              id
              name
              active
            }
          }`;
      graphqlRequestHandler('getAllFDCrops', query, variables, headers)
        .then((crops: IFdCrop[]) => resolve(crops || []))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateFarm(farmData: IUpdateFdFarm): Promise<IFdFarm> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {farmData};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variables($farmData: UpdateFarmDTO!) {
          updateFDFarm(farmData: $farmData) {
            id
            name
            address
            description
            numberOfLeasedHectares
            leaseEndDate
            ownedHectares
            farmArrangement
            fullTimeFarming
            irrigatedHectares
            drylandHectares
            borehole
            dam
            river
            shortTermGoals
            longTermGoals
            landComposition
            workforceNumber
            workerTrust
            employmentBeforeAndAfter
          }
        }`;
      graphqlRequestHandler('updateFDFarm', query, variables, headers)
        .then((farm: IFdFarm) => resolve(farm))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateFdProductionPlans(
  productionPlansData: ISaveFdProductionPlanDto[],
): Promise<IFdProductionPlan[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {productionPlansData};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variables(
          $productionPlansData: [SaveProductionPlanDTO!]!
        ) {
          createFDAddProductionPlans(productionPlansData: $productionPlansData) {
            id
            crop {
              id
              name
            }
            numberOfHectares
            estimatedYield
            plantingDate
            notes
            irrigation
            plantPopulation
            estimatedPrice
            areaOfDryLand
            areaUnderIrrigation
          }
        }`;
      graphqlRequestHandler(
        'createFDAddProductionPlans',
        query,
        variables,
        headers,
      )
        .then((productionPlans: IFdProductionPlan[]) =>
          resolve(productionPlans),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateFdProductionHistory(
  productionHistoryData: ISaveFdProductionHistory,
): Promise<IFdProductionHistory> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {productionHistoryData};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variable($productionHistoryData: ProductionHistoryDTO!) {
          createFDProductionHistory(productionHistoryData: $productionHistoryData) {
            id
            numberOfHectaresFarmed
            yieldPerHectare
            year
            notes
          }
        }
      `;
      graphqlRequestHandler(
        'createFDProductionHistory',
        query,
        variables,
        headers,
      )
        .then((productionHistory: IFdProductionHistory) =>
          resolve(productionHistory),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpdateFdFinancialPerformance(
  financialPerformanceData: ISaveFdFinancialPerformance,
): Promise<IFdFinancialPerformance> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {financialPerformanceData};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variable($financialPerformanceData: CreateFinancialPerformanceDTO!) {
          upsertFDFinancialPerformance(financialPerformanceData: $financialPerformanceData) {
            id
            year
            revenue
            expenses
            profit
            notes
          }
        }
      `;
      graphqlRequestHandler(
        'upsertFDFinancialPerformance',
        query,
        variables,
        headers,
      )
        .then((financialPerformance: IFdFinancialPerformance) =>
          resolve(financialPerformance),
        )
        .catch((error) => reject(error));
    });
  });
}

export async function apiCreateFdApplicationDoc(
  applicationDocData: ISaveFdDoc,
): Promise<IFdApplicationDocType> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {applicationDocData};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variables($applicationDocData: CreateApplicationDocDTO!) {
          FDCreateApplicationDoc(applicationDocData: $applicationDocData) {
            id
            documentType
            updatedAt
          }
        }
      `;
      graphqlRequestHandler('FDCreateApplicationDoc', query, variables, headers)
        .then((doc: IFdApplicationDocType) => resolve(doc))
        .catch((error) => reject(error));
    });
  });
}

export async function apiDeleteFdApplicationDoc(
  docId: number,
): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {docId};
    return new Promise((resolve, reject) => {
      const query = `
        mutation variables($docId: Float!) {
          FDDeleteApplicationDoc(docId: $docId)
        }
      `;
      graphqlRequestHandler('FDDeleteApplicationDoc', query, variables, headers)
        .then((deleted: boolean) => resolve(deleted))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetFdOperatingExpenses(): Promise<IGenericType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
        query{
          getAllFDExpenses {
              id
              name
            }
        }
      `;
      graphqlRequestHandler('getAllFDExpenses', query, variables, headers)
        .then((expenses: IGenericType[]) => resolve(expenses))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpsertFdOperatingCost(
  operatingCostData: ISaveFdOperatingCost,
): Promise<IFdOperatingCost> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {operatingCostData};
    return new Promise((resolve, reject) => {
      const mutation = `
        mutation upsertFDOperatingCost($operatingCostData: CreateOperatingCostDTO!) {
          upsertFDOperatingCost(operatingCostData: $operatingCostData) {
            id
            notes
          }
        }
      `;
      graphqlRequestHandler(
        'upsertFDOperatingCost',
        mutation,
        variables,
        headers,
      )
        .then((result: IFdOperatingCost) => resolve(result))
        .catch((error) => reject(error));
    });
  });
}

// Delete an Operating Cost row by id
export async function apiDeleteFdOperatingCost(id: number): Promise<boolean> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {id};
    return new Promise((resolve, reject) => {
      const mutation = `
        mutation deleteFDOperatingCost($id: Float!) {
          deleteFDOperatingCost(id: $id)
        }
      `;
      graphqlRequestHandler(
        'deleteFDOperatingCost',
        mutation,
        variables,
        headers,
      )
        .then((deleted: boolean) => resolve(deleted))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetFdAssets(): Promise<IFdFarmAssetList[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
        query{
          getAllFDFarmAssetList {
              id
              name
              assetCategory
              assetUnit
              description
          }
        }
      `;
      graphqlRequestHandler('getAllFDFarmAssetList', query, variables, headers)
        .then((assets: IFdFarmAssetList[]) => resolve(assets))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpsertFarmAsset(
  assetData: ISaveFdFarmAsset,
): Promise<IFdFarmAssetList> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {assetData};
    const mutation = `
      mutation upsertFarmAsset($assetData: FarmAssetDTO!) {
        upsertFarmAsset(assetData: $assetData) {
          id
          description
          year
          condition
          value
          pricePerUnit
          model
          make
          capacity
          assetType
        }
      }
    `;
    return new Promise((resolve, reject) => {
      graphqlRequestHandler('upsertFarmAsset', mutation, variables, headers)
        .then((result: IFdFarmAssetList) => resolve(result))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGetProgramsByFundingApplication(
  applicationId: string | number,
): Promise<IFarmInputProgram[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {applicationId};

    const query = `
      query GetProgramsByFundingApplication($applicationId: ID!) {
        findAllByFundingApplicationId(applicationId: $applicationId) {
          id
          createdDate
          updatedDate
          active
          type
          status
          hectares

          produce {
            id
            name
          }
          farmer {
            id
            name
            surname
          }
          lines {
            id
            product {
              name
              price
            }
            quantity
          }
        }
      }
    `;

    return new Promise<IFarmInputProgram[]>((resolve, reject) => {
      graphqlRequestHandler(
        'findAllByFundingApplicationId', // <- root field to extract
        query,
        variables,
        headers,
      )
        .then((programs: IFarmInputProgram[]) => resolve(programs))
        .catch((err) => reject(err));
    });
  });
}

export async function apiLinkProgramToFundingApplication(
  programId: string | number,
  applicationId: string | number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {programId, applicationId};

    const mutation = `
      mutation LinkProgramToFundingApplication($programId: ID!, $applicationId: ID!) {
        linkProgramToFundingApplication(
          programId: $programId
          applicationId: $applicationId
        ) {
          success
          message
        }
      }
    `;

    return new Promise<IGenericResponse>((resolve, reject) => {
      graphqlRequestHandler(
        'linkProgramToFundingApplication', // <- root field to extract
        mutation,
        variables,
        headers,
      )
        .then((resp: IGenericResponse) => resolve(resp))
        .catch((err) => reject(err));
    });
  });
}

export async function apiUnlinkProgramFromFundingApplication(
  programId: string | number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {programId};

    const mutation = `
      mutation UnlinkProgramFromFundingApplication($programId: ID!) {
        unlinkProgramFromFundingApplication(programId: $programId) {
          success
          message
        }
      }
    `;

    return new Promise<IGenericResponse>((resolve, reject) => {
      graphqlRequestHandler(
        'unlinkProgramFromFundingApplication', // root field
        mutation,
        variables,
        headers,
      )
        .then((resp: IGenericResponse) => resolve(resp))
        .catch((err) => reject(err));
    });
  });
}

export async function apiUpdateFundingApplicationLink(
  programId: string | number,
  applicationId: string | number,
): Promise<IGenericResponse> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {programId, applicationId};

    const mutation = `
      mutation UpdateFundingApplicationLink(
        $programId: ID!
        $applicationId: ID!
      ) {
        updateFundingApplicationLink(
          programId: $programId
          applicationId: $applicationId
        ) {
          success
          message
        }
      }
    `;

    return new Promise<IGenericResponse>((resolve, reject) => {
      graphqlRequestHandler(
        'updateFundingApplicationLink', // <- root field
        mutation,
        variables,
        headers,
      )
        .then((resp: IGenericResponse) => resolve(resp))
        .catch((err) => reject(err));
    });
  });
}

export async function apiGetFdLiabilities(): Promise<IGenericType[]> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {};
    return new Promise((resolve, reject) => {
      const query = `
        query{
          getAllFDLiabilityTypes {
              id
              name
          }
        }
      `;
      graphqlRequestHandler('getAllFDLiabilityTypes', query, variables, headers)
        .then((response: IGenericType[]) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpsertFdLiability(
  liabilityData: ISaveLiability,
): Promise<IFdLiability> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {liabilityData};
    const mutation = `
      mutation upsertFDLiability($liabilityData: CreateLiabilityDTO!) {
        upsertFDLiability(liabilityData: $liabilityData) {
          id
          creditLimitAmount
          currentBalanceLimit
          monthlyInstallmentAmount
          inArrears
          lender
        }
      }
    `;
    return new Promise((resolve, reject) => {
      graphqlRequestHandler('upsertFDLiability', mutation, variables, headers)
        .then((result: IFdLiability) => resolve(result))
        .catch((error) => reject(error));
    });
  });
}

export async function apiUpsertFdProductionCost(
  productionCostData: ISaveProductionCost,
): Promise<IFdProductionCost> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {productionCostData};
    const query = `
      mutation variables($productionCostData: CreateProductionCostDTO!) {
        upsertFDProductionCost(productionCostData: $productionCostData) {
          id
          plantingDate
          year
          numberOfHectares
          seed
          fertiliser
          chemical
          notes
        }
      }
    `;
    return new Promise((resolve, reject) => {
      graphqlRequestHandler('upsertFDProductionCost', query, variables, headers)
        .then((response: IFdProductionCost) => resolve(response))
        .catch((error) => reject(error));
    });
  });
}

export async function apiGenerateBusinessPlan(
  applicationId: number | string,
): Promise<IAiBusinessPlan> {
  /* 1️⃣  fetch auth-token first */
  const token = await lshGETAUTH();

  /* 2️⃣  GraphQL payload */
  const variables = {applicationId: Number(applicationId)};
  const query = `
    query variables($applicationId: Float!){
      generateAiBusinessPlan(applicationId: $applicationId){
        executiveSummary
        companyOverview{
          owner
          experience
          farmName
          landDetails
          waterRights
        }
        assets{
          description{risks strengths notes}
          content{name value year condition}
        }
        liabilities{
          description{risks strengths notes}
          content{name limit balance installment}
        }
        fundingRequest{
          description{risks strengths notes}
          content{name value}
        }
        productionPlan{
          description{risks strengths notes}
          content{
            crop
            hectares
            plantingDate
            plantPopulationPerHectare
            irrigation
            estimatedYieldTPerHectare
            estimatedPricePerT
          }
        }
        productionCosts{
          description{risks strengths notes}
          content{name value}
        }
        operatingCosts{
          description{risks strengths notes}
          content{name value}
        }
        financialProjections{
          description{risks strengths notes}
          content{revenue costs netProfit}
        }
        team{
          description{risks strengths notes}
          content{name role}
        }
        customers{
          description{risks strengths notes}
          content{name crops}
        }
        suppliers{name crops}
        applicationStrengths
        applicationWeaknesses
        applicationMitigation{
          description
          content{risk mitigation}
        }
        productionHistory{
          description{risks strengths notes}
          content{year crop hectares yield}
        }
        financialHistory{
          description{risks strengths notes}
          content{year revenue costs netProfit}
        }
        conclusion{
          description
          recommendations
        }
      }
    }`;

  /* 3️⃣  make request */
  return graphqlRequestHandler('generateAiBusinessPlan', query, variables, {
    Authorization: token,
  });
}

export async function apiUpdateFdApplicationState(
  applicationId: string | number,
  newState: EApplicationStateType,
): Promise<IFdApplicationType> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    // GraphQL variables
    const variables = {
      applicationId: String(applicationId),
      state: newState,
    };

    // GraphQL mutation
    const query = `
      mutation updateFDApplicationState(
        $applicationId: ID!
        $state: EApplicationStateType!
      ) {
        updateFDApplicationState(
          applicationId: $applicationId
          state: $state
        ) {
          id
          applicationState    
          completedSections
          incompleteSections
          completedSectionsPercentage
          progress
          subProgress
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'updateFDApplicationState',
        query,
        variables,
        headers,
      )
        .then((updated: IFdApplicationType) => resolve(updated))
        .catch(reject);
    });
  });
}

/**
 * Create or update application ownership (assign owner and reporting-to).
 * @param applicationOwnership Ownership payload
 */
// eslint-disable-next-line @typescript-eslint/naming-convention
export async function apiCreateOrUpdateFDApplicationOwnership(
  applicationOwnership: ICreateApplicationOwnershipDto,
): Promise<IApplicationOwnershipType> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    // Map to backend expected input field names
    const mapped = {
      id: applicationOwnership.id,
      applicationId: String(applicationOwnership.applicationId),
      ownerId: String(applicationOwnership.ownerId),
      reportingToId: String(applicationOwnership.reportingToId),
      state: applicationOwnership.state,
      notes: applicationOwnership.notes,
      handOver: applicationOwnership.handOver,
    } as any;
    const variables = {applicationOwnership: mapped};
    const query = `
      mutation variables($applicationOwnership: CreateApplicationOwnershipDTO!) {
        createOrUpdateFDApplicationOwnership(
          applicationOwnership: $applicationOwnership
        ) {
          id
          owner { id name surname }
          ownerId
          reportingTo { id name surname }
          reportingToId
          state
          notes
          createdAt
          updatedAt
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'createOrUpdateFDApplicationOwnership',
        query,
        variables,
        headers,
      )
        .then((resp: IApplicationOwnershipType) => resolve(resp))
        .catch(reject);
    });
  });
}

/* ────────────────────────────────
   1️⃣  Get ALL available team roles
   ──────────────────────────────── */
export async function apiGetAllFarmTeamRoles(): Promise<IGenericType[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const query = `
      query getAllFDFarmTeamRoles {
        getAllFDFarmTeamRoles {
          id
          name
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getAllFDFarmTeamRoles',
        query,
        {}, // no variables
        headers,
      )
        .then((roles: IGenericType[]) => resolve(roles))
        .catch(reject);
    });
  });
}

/* ──────────────────────────────────────────────
   2️⃣  Fetch existing team members for an application
   ────────────────────────────────────────────── */
export async function apiGetFarmTeamsByApplicationId(
  applicationId: string | number,
): Promise<IFarmTeam[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const variables = {id: Number(applicationId)};

    const query = `
      query getFDFarmTeamsByApplicationId($id: Float!) {
        getFDFarmTeamsByApplicationId(id: $id) {
          id
          name
          farmTeamRole {
            id
            name
          }
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getFDFarmTeamsByApplicationId',
        query,
        variables,
        headers,
      )
        .then((team: IFarmTeam[]) => resolve(team))
        .catch(reject);
    });
  });
}

/* ────────────────────────────────────────────────
   3️⃣  Create **or** update a single team-member record
       (Pass an "id" in farmTeamData to update)
   ──────────────────────────────────────────────── */
type CreateFarmTeamDTO = {
  id?: number; // include to update
  name: string;
  description?: string | null;
  farmTeamRoleId: number;
  applicationId: number;
};

export async function apiCreateFdFarmTeam(
  farmTeamData: CreateFarmTeamDTO,
): Promise<{id: number}> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const variables = {farmTeamData};

    const mutation = `
      mutation createFDFarmTeam($farmTeamData: CreateFarmTeamDTO!) {
        createFDFarmTeam(farmTeamData: $farmTeamData) {
          id
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler('createFDFarmTeam', mutation, variables, headers)
        .then((resp: {id: number}) => resolve(resp))
        .catch(reject);
    });
  });
}

/* ────────────────────────────────
   1️⃣  Get ALL available customers
   ──────────────────────────────── */
export async function apiGetAllFdCustomers(): Promise<IGenericType[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const query = `
      query getAllFDCustomers {
        getAllFDCustomers {
          id
          name
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getAllFDCustomers',
        query,
        {}, // no variables
        headers,
      )
        .then((list: IGenericType[]) => resolve(list))
        .catch(reject);
    });
  });
}

/* ────────────────────────────────
   2️⃣  Get ALL available crops / products
   ──────────────────────────────── */
export async function apiGetAllFdCrops(): Promise<IGenericType[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const query = `
      query getAllFDCrops {
        getAllFDCrops {
          id
          name
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler('getAllFDCrops', query, {}, headers)
        .then((list: IGenericType[]) => resolve(list))
        .catch(reject);
    });
  });
}

/* ──────────────────────────────────────────────
   3️⃣  Fetch existing customer-crop pairs for an application
   ────────────────────────────────────────────── */
export async function apiGetCustomerSuppliersByApplicationId(
  applicationId: string | number,
): Promise<ICustomerSupplier[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const variables = {id: Number(applicationId)};

    const query = `
      query getFDCustomerSuppliersByApplicationId($id: Float!) {
        getFDCustomerSuppliersByApplicationId(id: $id) {
          id
          crop {
            id
            name
          }
          customer {
            id
            name
          }
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'getFDCustomerSuppliersByApplicationId',
        query,
        variables,
        headers,
      )
        .then((list: ICustomerSupplier[]) => resolve(list))
        .catch(reject);
    });
  });
}

/* ────────────────────────────────────────────────
   4️⃣  Create **or** update a single customer-crop record
       (Pass an "id" in customerSupplierData to update)
   ──────────────────────────────────────────────── */
type CreateCustomerSupplierDto = {
  id?: number; // include to update, omit to create
  applicationId: number;
  customerId: number;
  cropId: number;
};

export async function apiCreateFdCustomerSupplier(
  customerSupplierData: CreateCustomerSupplierDto,
): Promise<{id: number}> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const variables = {customerSupplierData};

    const mutation = `
      mutation createFDCustomerSupplier(
        $customerSupplierData: CreateCustomerSupplierDTO!
      ) {
        createFDCustomerSupplier(customerSupplierData: $customerSupplierData) {
          id
        }
      }
    `;

    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'createFDCustomerSupplier',
        mutation,
        variables,
        headers,
      )
        .then((resp: {id: number}) => resolve(resp))
        .catch(reject);
    });
  });
}

/* ───────────────────────────────────────────────
   1️⃣  Load every supplier (and their products)
   ─────────────────────────────────────────────── */

export async function apiGetAllFdSuppliers(): Promise<
  {id: number; name: string; products: {id: number; name: string}[]}[]
> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const query = `
      query getFDAllSuppliers {
        getFDAllSuppliers {
          id
          name
          products {
            id
            name
          }
        }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler('getFDAllSuppliers', query, {}, headers)
        .then(resolve)
        .catch(reject),
    );
  });
}

/* ───────────────────────────────────────────────
   2️⃣  Fetch existing supplier⇢product links for an application
   ─────────────────────────────────────────────── */
export async function apiGetFarmerSuppliersByApplicationId(
  applicationId: string | number,
): Promise<
  {
    id: number;
    supplierList: {id: number; name: string};
    supplierProductList: {id: number; name: string};
  }[]
> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {id: Number(applicationId)};

    const query = `
      query getFDFarmerSuppliersByApplicationId($id: Float!) {
        getFDFarmerSuppliersByApplicationId(id: $id) {
          id
          supplierList { id name }
          supplierProductList { id name }
        }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler(
        'getFDFarmerSuppliersByApplicationId',
        query,
        variables,
        headers,
      )
        .then(resolve)
        .catch(reject),
    );
  });
}

/* ───────────────────────────────────────────────
   3️⃣  Create **or** update one supplier⇢product link
   ─────────────────────────────────────────────── */
type CreateFarmerSupplierDto = {
  id?: number;
  supplierId: number;
  supplierProductId: number;
  applicationId: number;
};

export async function apiCreateFdFarmerSupplier(
  farmerSupplierData: CreateFarmerSupplierDto,
): Promise<{id: number}> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {farmerSupplierData};

    const mutation = `
      mutation createFDFarmerSupplier($farmerSupplierData: CreateFarmerSupplierDTO!) {
        createFDFarmerSupplier(farmerSupplierData: $farmerSupplierData) { id }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler(
        'createFDFarmerSupplier',
        mutation,
        variables,
        headers,
      )
        .then(resolve)
        .catch(reject),
    );
  });
}

/* ------------------------- getAll (static master list) -------------------- */
export async function apiGetAllFarmRisks(): Promise<IFarmRiskBasic[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};

    const query = `
      query {
        getAllFDFarmRisks { id name }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler('getAllFDFarmRisks', query, {}, headers)
        .then((res) => resolve(res as IFarmRiskBasic[]))
        .catch(reject),
    );
  });
}

/* -------------------- get risks already linked to an app ------------------ */
export async function apiGetFarmRisksByApplicationId(
  applicationId: number | string,
): Promise<IFarmRiskByApp[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {id: Number(applicationId)};

    const query = `
      query getFDFarmRisksByApplicationId($id: Float!) {
        getFDFarmRisksByApplicationId(id: $id) {
          id
          mitigation
          problem
          risk { id name }
        }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler(
        'getFDFarmRisksByApplicationId',
        query,
        variables,
        headers,
      )
        .then((res) => resolve(res as IFarmRiskByApp[]))
        .catch(reject),
    );
  });
}

/* ------------------------- create / update single risk -------------------- */
export async function apiCreateFdFarmRisk(
  farmRiskData: ICreateFarmRiskDto,
): Promise<{id: number}> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {farmRiskData};

    const mutation = `
      mutation createFDFarmRisk($farmRiskData: CreateFarmRiskDTO!) {
        createFDFarmRisk(farmRiskData: $farmRiskData) { id }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler('createFDFarmRisk', mutation, variables, headers)
        .then(resolve)
        .catch(reject),
    );
  });
}

export async function apiRunItcTraderApplication(
  data: IRunItcTraderApplicationDto,
): Promise<IitcDoc> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = data;

    const mutation = `
      mutation runItcTraderApplication(
        $name: String!
        $surname: String!
        $idNumber: String!
        $externalServiceRequest: Boolean!
      ) {
        runItcTraderApplication(
          name: $name
          surname: $surname
          idNumber: $idNumber
          externalServiceRequest: $externalServiceRequest
        ) {
          personName
          personSurname
          finalDocLink
          rawDataLink
          requester { name }
          requestedOn
        }
      }
    `;

    return new Promise((resolve, reject) =>
      graphqlRequestHandler(
        'runItcTraderApplication',
        mutation,
        variables,
        headers,
      )
        .then(resolve)
        .catch(reject),
    );
  });
}

export async function apiPerformCompanyCreditCheck(
  payload: IPerformCompanyCreditCheckDto,
): Promise<ICompanyItcDoc> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {...payload};

    const mutation = `
      query performCompanyCreditCheck(
        $regNumber1: String!
        $regNumber2: String!
        $regNumber3: String!
        $refresh: Boolean!
      ) {
        performCompanyCreditCheck(
          regNumber1: $regNumber1
          regNumber2: $regNumber2
          regNumber3: $regNumber3
          refresh: $refresh
        ) {
          id
          companyName
          companyRegNumber
          finalDocLink
          rawDataLink
          requester { name }
        }
      }
    `;

    return new Promise<ICompanyItcDoc>((resolve, reject) =>
      graphqlRequestHandler(
        'performCompanyCreditCheck',
        mutation,
        variables,
        headers,
      )
        .then((res) => resolve(res as ICompanyItcDoc))
        .catch(reject),
    );
  });
}

/* -----------------------------------------------------------
 * 1.  Get funding-ask by application-id
 * --------------------------------------------------------- */
export async function apiGetFdFundingAsksByApplicationId(
  applicationId: number,
): Promise<IFdFundingAsk | undefined> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {id: applicationId};

    const query = `
      query getFDFundingAsksByApplicationId($id: Float!) {
        getFDFundingAsksByApplicationId(id: $id) {
          id
          fundingRequestCosts { id label cost }
        }
      }
    `;

    return new Promise<IFdFundingAsk | undefined>((resolve, reject) =>
      graphqlRequestHandler(
        'getFDFundingAsksByApplicationId',
        query,
        variables,
        headers,
      )
        .then((res) => resolve(res as IFdFundingAsk))
        .catch(reject),
    );
  });
}

/* -----------------------------------------------------------
 * 2.  Create / update a funding-ask
 *     (Back-end mutation name = createFDFundingAsk)
 * --------------------------------------------------------- */
export async function apiCreateFdFundingAsk(payload: {
  applicationId: number;
  notes?: string;
  fundingRequestCosts: IFdFundingRequestCost[];
}): Promise<IFdFundingAsk> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {data: payload};

    const mutation = `
      mutation createFDFundingAsk($data: CreateFundingAskDTO!) {
        createFDFundingAsk(data: $data) {
          id
          fundingRequestCosts { id label cost }
          notes
        }
      }
    `;

    return new Promise<IFdFundingAsk>((resolve, reject) =>
      graphqlRequestHandler('createFDFundingAsk', mutation, variables, headers)
        .then((res) => resolve(res as IFdFundingAsk))
        .catch(reject),
    );
  });
}

/* ──────────────────────────────────────────────────────────────
   Delete a farmer-supplier link
   ────────────────────────────────────────────────────────────── */
export async function apiDeleteFarmerSupplier(payload: {
  applicationId: number;
  supplierId: number;
  supplierProductId: number;
}): Promise<boolean> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {...payload};

    const mutation = `
      mutation deleteFarmerSupplier(
        $applicationId: Float!
        $supplierId: Float!
        $supplierProductId: Float!
      ) {
        deleteFarmerSupplier(
          applicationId: $applicationId
          supplierId: $supplierId
          supplierProductId: $supplierProductId
        )
      }
    `;

    return new Promise<boolean>((resolve, reject) =>
      graphqlRequestHandler(
        'deleteFarmerSupplier',
        mutation,
        variables,
        headers,
      )
        .then((res) => resolve(res as boolean))
        .catch(reject),
    );
  });
}

/* ──────────────────────────────────────────────────────────────
   Delete a customer-supplier link
   ────────────────────────────────────────────────────────────── */
export async function apiDeleteCustomerSupplier(payload: {
  applicationId: number;
  customerId: number;
  cropId: number;
}): Promise<boolean> {
  const headers = {Authorization: await lshGETAUTH()};

  /* --- make 100 % sure everything is numeric --- */
  const variables = {
    applicationId: Number(payload.applicationId),
    customerId: Number(payload.customerId),
    cropId: Number(payload.cropId),
  };

  const mutation = `
    mutation deleteCustomerSupplier(
      $applicationId: Float!
      $customerId: Float!
      $cropId: Float!
    ) {
      deleteCustomerSupplier(
        applicationId: $applicationId
        customerId: $customerId
        cropId: $cropId
      )
    }
  `;

  return new Promise<boolean>((resolve, reject) =>
    graphqlRequestHandler(
      'deleteCustomerSupplier',
      mutation,
      variables,
      headers,
    )
      .then((res) => resolve(Boolean(res)))
      .catch(reject),
  );
}

export async function apiGetWidgets(
  limit?: number,
  offset?: number,
): Promise<IWidget[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {limit, offset};
    const query = `
      query variables($limit: Int, $offset: Int) {
        supplierWidgets(limit: $limit, offset: $offset) {
          id
          supplierId
          name
          x
          y
          width
          height
        }
      }
    `;
    return new Promise((resolve, reject) => {
      graphqlRequestHandler('supplierWidgets', query, variables, headers)
        .then(resolve)
        .catch(reject);
    });
  });
}

export async function apiReplaceSupplierWidgets(
  inputs: IWidgetInput[],
): Promise<IWidget[]> {
  return lshGETAUTH().then((token) => {
    const headers = {Authorization: token};
    const variables = {input: inputs};
    const mutation = `
      mutation variables($input: [SupplierWidgetInput!]!) {
        supplierWidgetsReplaceAll(input: $input) {
          id
          supplierId
          name
          x
          y
          width
          height
        }
      }
    `;
    return new Promise((resolve, reject) => {
      graphqlRequestHandler(
        'supplierWidgetsReplaceAll',
        mutation,
        variables,
        headers,
      )
        .then(resolve)
        .catch(reject);
    });
  });
}
