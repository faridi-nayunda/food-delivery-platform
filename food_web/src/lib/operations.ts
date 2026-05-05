export const OPERATIONS = {
  LOGIN: `
    mutation Token($username: String!, $password: String!) {
      tokenAuth(username: $username, password: $password) {
        success
        errors
        token
        refreshToken
        user {
          id
          username
          email
          firstName
          lastName
        }
      }
    }
  `,

  GET_MY_PROFILE: `
    query MyProfile {
      myProfile {
        response { id status message code }
        data {
          uniqueId
          firstName
          lastName
          email
          profileType
          photo
          isActive
          isVerified
          permissions
          role {
            uniqueId
            name
            isSuperAdmin
            permissions { uniqueId code }
          }
        }
      }
    }
  `,

  GET_DASHBOARD_ANALYTICS: `
    query GetDashboardAnalytics($useCache: Boolean!) {
      getDashboardAnalytics(useCache: $useCache) {
        response { id status message code }
        data {
          stats {
            totalRevenue
            totalOrders
            activeRestaurants
            activeCouriers
            pendingOrders
            deliveredOrders
          }
          revenueChart {
            date
            amount
          }
        }
      }
    }
  `,

  GET_RESTAURANTS: `
    query GetRestaurants($filtering: RestaurantFilteringInput) {
      getRestaurants(filtering: $filtering) {
        response { id status message code }
        page { number numberOfPages currentPageNumber totalElements }
        data {
          uniqueId
          name
          category
          status
          rating
          totalReviews
          isFeatured
          isActive
          owner {
            uniqueId
            firstName
            lastName
            email
          }
        }
      }
    }
  `,

  GET_ORDERS: `
    query GetOrders($filtering: OrderFilteringInput) {
      getOrders(filtering: $filtering) {
        response { id status message code }
        page { number numberOfPages currentPageNumber totalElements }
        data {
          uniqueId
          orderNumber
          status
          total
          createdAt
          customer {
            firstName
            lastName
            email
          }
          restaurant {
            name
          }
        }
      }
    }
  `,

  GET_USERS: `
    query GetUsers($filtering: UserFilteringInput) {
      getUsers(filtering: $filtering) {
        response { id status message code }
        page { number numberOfPages currentPageNumber totalElements }
        data {
          uniqueId
          firstName
          lastName
          email
          profileType
          isActive
          isVerified
          role {
            name
          }
        }
      }
    }
  `,

  CREATE_USER: `
    mutation CreateUser($input: UserInput!) {
      createUser(input: $input) {
        response { id status message code }
        data {
          uniqueId
          firstName
          lastName
          email
        }
      }
    }
  `,

  DELETE_USER: `
    mutation DeleteUser($uniqueId: String!) {
      deleteUser(uniqueId: $uniqueId) {
        response { id status message code }
      }
    }
  `,

  CREATE_RESTAURANT: `
    mutation CreateRestaurant($input: RestaurantInput!) {
      createRestaurant(input: $input) {
        response { id status message code }
        data {
          uniqueId
          name
        }
      }
    }
  `,
};
