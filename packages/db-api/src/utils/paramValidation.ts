export const getPaginationParams = (
  req: { query: { page?: string; limit?: string } },
  defaultPage = 0,
  defaultLimit = 10,
): { page: number; limit: number } => {
  const page = parseInt(req.query.page as string, 10) || defaultPage;
  const limit = parseInt(req.query.limit as string, 10) || defaultLimit;

  return { page, limit };
};
