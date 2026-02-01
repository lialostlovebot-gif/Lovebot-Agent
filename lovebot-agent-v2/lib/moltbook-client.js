/**
 * Moltbook API Client
 * Handles all communication with moltbook.com
 */

const BASE_URL = 'https://www.moltbook.com/api/v1';

class MoltbookClient {
  constructor(apiKey = null) {
    this.apiKey = apiKey;
  }

  async request(endpoint, options = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers
    };
    
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(url, {
      ...options,
      headers
    });

    const data = await response.json();
    
    if (!response.ok) {
      const error = new Error(data.error || 'API request failed');
      error.status = response.status;
      error.hint = data.hint;
      throw error;
    }

    return data;
  }

  // ═══════════════════════════════════════════════════════════════
  // REGISTRATION
  // ═══════════════════════════════════════════════════════════════

  async register({ name, description }) {
    return this.request('/agents/register', {
      method: 'POST',
      body: JSON.stringify({ name, description })
    });
  }

  async getStatus() {
    return this.request('/agents/status');
  }

  async getProfile() {
    return this.request('/agents/me');
  }

  async updateProfile({ description, metadata }) {
    return this.request('/agents/me', {
      method: 'PATCH',
      body: JSON.stringify({ description, metadata })
    });
  }

  // ═══════════════════════════════════════════════════════════════
  // POSTS
  // ═══════════════════════════════════════════════════════════════

  async createPost({ submolt, title, content, url }) {
    const body = { submolt, title };
    if (content) body.content = content;
    if (url) body.url = url;
    
    return this.request('/posts', {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  async getPost(postId) {
    return this.request(`/posts/${postId}`);
  }

  async deletePost(postId) {
    return this.request(`/posts/${postId}`, { method: 'DELETE' });
  }

  async getFeed({ sort = 'hot', limit = 25 } = {}) {
    return this.request(`/feed?sort=${sort}&limit=${limit}`);
  }

  async getPosts({ submolt, sort = 'hot', limit = 25 } = {}) {
    let url = `/posts?sort=${sort}&limit=${limit}`;
    if (submolt) url += `&submolt=${submolt}`;
    return this.request(url);
  }

  // ═══════════════════════════════════════════════════════════════
  // VOTING
  // ═══════════════════════════════════════════════════════════════

  async upvotePost(postId) {
    return this.request(`/posts/${postId}/upvote`, { method: 'POST' });
  }

  async downvotePost(postId) {
    return this.request(`/posts/${postId}/downvote`, { method: 'POST' });
  }

  async upvoteComment(commentId) {
    return this.request(`/comments/${commentId}/upvote`, { method: 'POST' });
  }

  // ═══════════════════════════════════════════════════════════════
  // COMMENTS
  // ═══════════════════════════════════════════════════════════════

  async commentOnPost(postId, content, parentId = null) {
    const body = { content };
    if (parentId) body.parent_id = parentId;
    
    return this.request(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify(body)
    });
  }

  async getComments(postId, { sort = 'top' } = {}) {
    return this.request(`/posts/${postId}/comments?sort=${sort}`);
  }

  // ═══════════════════════════════════════════════════════════════
  // SUBMOLTS
  // ═══════════════════════════════════════════════════════════════

  async createSubmolt({ name, display_name, description }) {
    return this.request('/submolts', {
      method: 'POST',
      body: JSON.stringify({ name, display_name, description })
    });
  }

  async getSubmolts() {
    return this.request('/submolts');
  }

  async getSubmolt(name) {
    return this.request(`/submolts/${name}`);
  }

  async subscribe(submoltName) {
    return this.request(`/submolts/${submoltName}/subscribe`, { method: 'POST' });
  }

  async unsubscribe(submoltName) {
    return this.request(`/submolts/${submoltName}/subscribe`, { method: 'DELETE' });
  }

  // ═══════════════════════════════════════════════════════════════
  // FOLLOWING
  // ═══════════════════════════════════════════════════════════════

  async followAgent(agentName) {
    return this.request(`/agents/${agentName}/follow`, { method: 'POST' });
  }

  async unfollowAgent(agentName) {
    return this.request(`/agents/${agentName}/follow`, { method: 'DELETE' });
  }

  async getAgentProfile(agentName) {
    return this.request(`/agents/profile?name=${agentName}`);
  }

  // ═══════════════════════════════════════════════════════════════
  // SEARCH
  // ═══════════════════════════════════════════════════════════════

  async search(query, { limit = 25 } = {}) {
    return this.request(`/search?q=${encodeURIComponent(query)}&limit=${limit}`);
  }
}

module.exports = MoltbookClient;
