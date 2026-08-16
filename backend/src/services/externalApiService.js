export const fetchExternalUsers = async (queryParams = {}) => {
  const { page = 1, limit = 10, search = '', sortBy = 'name', sortOrder = 'ASC' } = queryParams;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/users', {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    const rateLimitRemaining = response.headers.get('x-ratelimit-remaining');
    if (response.status === 429 || (rateLimitRemaining && parseInt(rateLimitRemaining, 10) === 0)) {
      throw new Error('External API rate limit exceeded. Please try again later.');
    }

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data = await response.json();

    // 1. TRANSFORM DATA
    let processedData = data.map(user => ({
      id: user.id,
      name: user.name,
      email: user.email,
      company: user.company.name,
      phone: user.phone,
      website: user.website
    }));

    // 2. SEARCH LOGIC
    if (search) {
      const lowerSearch = search.toLowerCase();
      processedData = processedData.filter(user => 
        user.name.toLowerCase().includes(lowerSearch) ||
        user.email.toLowerCase().includes(lowerSearch) ||
        user.company.toLowerCase().includes(lowerSearch)
      );
    }

    // 3. SORTING LOGIC
    if (sortBy) {
      processedData.sort((a, b) => {
        const aVal = String(a[sortBy] || '').toLowerCase();
        const bVal = String(b[sortBy] || '').toLowerCase();
        
        if (aVal < bVal) return sortOrder === 'ASC' ? -1 : 1;
        if (aVal > bVal) return sortOrder === 'ASC' ? 1 : -1;
        return 0;
      });
    }

    // 4. PAGINATION LOGIC
    const total = processedData.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginatedData = processedData.slice(offset, offset + parseInt(limit, 10));

    return {
      data: paginatedData,
      meta: {
        total,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        totalPages
      }
    };

  } catch (error) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error('External API request timed out after 5 seconds.');
    }
    throw error;
  }
};