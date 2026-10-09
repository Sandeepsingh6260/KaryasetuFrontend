export const lovable = {
  auth: {
    signInWithOAuth: async () => {
      return { error: new Error("OAuth not configured in standalone mode") };
    },
  },
};
