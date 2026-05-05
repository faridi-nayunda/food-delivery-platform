export const GET_RESTAURANTS = `
  query GetRestaurants($filtering: RestaurantFilteringInput) {
    getRestaurants(filtering: $filtering) {
      response { id status message code }
      data {
        uniqueId
        name
        slug
        description
        category
        logo
        coverImage
        rating
        totalReviews
        deliveryFee
        avgPrepTime
        isFeatured
      }
    }
  }
`;

export const GET_RESTAURANT_DETAIL = `
  query GetRestaurant($uniqueId: String, $slug: String) {
    getRestaurant(uniqueId: $uniqueId, slug: $slug) {
      response { id status message code }
      data {
        uniqueId
        name
        description
        category
        logo
        coverImage
        address
        phone
        deliveryFee
        minOrder
        avgPrepTime
        rating
        totalReviews
        operatingHours {
          day
          openTime
          closeTime
          isClosed
        }
      }
    }
  }
`;

export const GET_MENU_CATEGORIES = `
  query GetMenuCategories($filtering: MenuFilteringInput) {
    getMenuCategories(filtering: $filtering) {
      response { id status message code }
      data {
        uniqueId
        name
        description
        items {
          uniqueId
          name
          description
          price
          image
          isPopular
        }
      }
    }
  }
`;

export const GET_MY_ORDERS = `
  query GetOrders($filtering: OrderFilteringInput) {
    getOrders(filtering: $filtering) {
      response { id status message code }
      data {
        uniqueId
        orderNumber
        status
        total
        createdAt
        restaurant {
          name
          logo
        }
      }
    }
  }
`;

export const GET_ORDER_DETAIL = `
  query GetOrder($uniqueId: String!) {
    getOrder(uniqueId: $uniqueId) {
      response { id status message code }
      data {
        uniqueId
        orderNumber
        status
        total
        subtotal
        deliveryFee
        createdAt
        deliveryAddress
        items {
          uniqueId
          menuItem { name }
          quantity
          unitPrice
          totalPrice
        }
        history {
          status
          note
          createdAt
        }
      }
    }
  }
`;
