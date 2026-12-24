import { json, query, route } from '../lib/http.js';
import { profile } from '../lib/leetcode.js';
/* cached for 30 minutes at the edge, so LeetCode is asked rarely */
export default route({ GET: async (req, res) => json(res, 200, (await profile(query(req).get('u'))).data, 'public, s-maxage=1800, stale-while-revalidate=86400') });
