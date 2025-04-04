import {graphqlRequestHandler} from 'constants/Api';
import {IUser} from 'constants/interfaces';
import {lshGETAUTH} from 'services/LocalStorageService';

export async function apiGetUser(userId: string): Promise<IUser> {
  return lshGETAUTH().then((data) => {
    const headers = {Authorization: data};
    const variables = {userId};
    return new Promise((resolve, reject) => {
      const query = `
            query variables($userId: ID){
              user(userId: $userId){
                id
                farmer{
                  id
                  name
                  surname
                  email
                  farm{
                      id
                      name
                      sizeHectares
                      type
                      turnover
                      province
                      latLong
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
