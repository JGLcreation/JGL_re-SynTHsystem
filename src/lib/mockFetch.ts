// src/lib/mockFetch.ts

const originalFetch = window.fetch;

// Mock database in localStorage
const db = {
  users: JSON.parse(localStorage.getItem('mock_db_users') || '[]'),
  projects: JSON.parse(localStorage.getItem('mock_db_projects') || '[]'),
  save: () => {
    localStorage.setItem('mock_db_users', JSON.stringify(db.users));
    localStorage.setItem('mock_db_projects', JSON.stringify(db.projects));
  }
};

// Initialize if empty or outdated
const storedUsers = localStorage.getItem('mock_db_users');
const defaultUsers = [
    { id: '1', username: 'admin', password: 'admin123', role: 'Administrator', fullName: 'System Admin', approved: true },
    { id: '2', username: 'faculty1', password: 'faculty123', role: 'Faculty', fullName: 'Dr. Jane Smith', approved: true },
    { id: '3', username: 'student1', password: 'student123', role: 'Student', fullName: 'John Doe', approved: true }
  ];

if (!storedUsers || JSON.parse(storedUsers).length === 0) {
  db.users = defaultUsers;
  db.save();
} else {
  // Ensure we have the defaults if they are missing
  db.users = JSON.parse(storedUsers);
}

export const customFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === 'string' ? input : (input instanceof Request ? input.url : input.toString());
  const options = init || {};
  const method = options.method || 'GET';
  let body: any = {};
  if (options.body && typeof options.body === 'string') {
    try {
      body = JSON.parse(options.body);
    } catch (e) {
      body = options.body;
    }
  } else if (options.body instanceof FormData) {
      body = {};
      options.body.forEach((value, key) => {
          body[key] = value;
      });
      // Specifically handle keywords if passed as a stringified JSON in FormData
      if (typeof body.keywords === 'string') {
          try {
              body.keywords = JSON.parse(body.keywords);
          } catch(e) {}
      }
  } else {
    body = options.body;
  }

  // Mock responses
  if (url === '/api/auth/login' && method === 'POST') {
    const user = db.users.find((u: any) => u.username === body.username && u.password === body.password);
    if (user) {
      return new Response(JSON.stringify({ 
        token: 'mock-token',
        user: { id: user.id, username: user.username, role: user.role, fullName: user.fullName, approved: user.approved }
      }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
  }

  if (url === '/api/auth/register' && method === 'POST') {
    if (db.users.find((u: any) => u.username === body.username)) {
      return new Response(JSON.stringify({ error: 'Username taken' }), { status: 400 });
    }
    const newUser = { id: Math.random().toString(), ...body, approved: body.role !== 'Faculty' };
    db.users.push(newUser);
    db.save();
    return new Response(JSON.stringify({
        token: 'mock-token',
        user: newUser
    }), { status: 201 });
  }
  
  if (url.startsWith('/api/projects') && method === 'GET') {
    return new Response(JSON.stringify(db.projects), { status: 200 });
  }

  if (url === '/api/projects' && method === 'POST') {
    const newProject = { ...body, id: Math.random().toString(), status: 'Pending' };
    db.projects.push(newProject);
    db.save();
    return new Response(JSON.stringify(newProject), { status: 201 });
  }

  if (url === '/api/admin/users' && method === 'GET') {
    return new Response(JSON.stringify(db.users), { status: 200 });
  }

  if (url === '/api/admin/logs' && method === 'GET') {
    return new Response(JSON.stringify([]), { status: 200 });
  }
  
  if (url === '/api/admin/stats' && method === 'GET') {
    return new Response(JSON.stringify({ totalUsers: db.users.length, totalProjects: db.projects.length }), { status: 200 });
  }
  
  if (url.match(/\/api\/admin\/users\/.*\/approve/) && method === 'PATCH') {
    const userId = url.split('/')[4];
    const user = db.users.find((u: any) => u.id === userId);
    if(user) {
        user.approved = true;
        db.save();
        return new Response(JSON.stringify(user), { status: 200 });
    }
    return new Response(null, { status: 404 });
  }

  if (url.match(/\/api\/admin\/users\/.*/) && method === 'DELETE') {
    const userId = url.split('/')[4];
    db.users = db.users.filter((u: any) => u.id !== userId);
    db.save();
    return new Response(null, { status: 204 });
  }

  if (url === '/api/faculty' && method === 'GET') {
    return new Response(JSON.stringify(db.users.filter((u: any) => u.role === 'Faculty')), { status: 200 });
  }

  if (url.match(/\/api\/projects\/.*\/status/) && method === 'PATCH') {
    const id = url.split('/')[3];
    const project = db.projects.find((p: any) => p.id === id);
    if(project) {
        project.status = body.status;
        db.save();
        return new Response(JSON.stringify(project), { status: 200 });
    }
    return new Response(null, { status: 404 });
  }

  // Default to original fetch for other requests, or return 404
  return originalFetch(input, init);
};
