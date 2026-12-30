const linking = {
  prefixes: ['myfirstapp://'],

  config: {
    screens: {
      Home: 'home',

      Tasks: 'tasks',

      Products: {
        initialRouteName: 'ProductsList',
        screens: {
          ProductsList: 'products',
          ProductDetails: 'product/:productId',
        },
      },

      Cart: 'cart',

      Profile: 'profile',
    },
  },
};

export default linking;




