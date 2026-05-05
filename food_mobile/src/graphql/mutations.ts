export const LOGIN_MUTATION = `
  mutation Token($username: String!, $password: String!) {
    tokenAuth(username: $username, password: $password) {
      success
      errors
      token
      refreshToken
      user {
        id
        username
      }
    }
  }
`;

export const CREATE_USER = `
  mutation CreateUser($input: UserInput!) {
    createUser(input: $input) {
      response { id status message code }
      data {
        uniqueId
        email
      }
    }
  }
`;

export const PLACE_ORDER = `
  mutation CreateOrder($input: OrderInput!) {
    createOrder(input: $input) {
      response { id status message code }
      data {
        uniqueId
        orderNumber
      }
    }
  }
`;
