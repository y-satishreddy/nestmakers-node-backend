# Nestmakers — Node.js / Express Backend API

RESTful backend API for the **Nestmakers** React platform and admin portal, providing **blog CMS**, **career postings**, and **image upload** endpoints backed by **MySQL2** and **Multer**.

## Key Features

- Image uploads for the React Quill rich-text editor via `multer` (served from `/uploads`)
- Automatic URL slug generation for blog posts
- Full CRUD APIs for blogs and career postings
- CORS enabled for frontend integration

## API Endpoints

### Media Upload
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/upload` | Upload an image (`image` multipart field) and return its URL |

### Blogs
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/blogs` | Create a blog post (with optional image upload) |
| `GET` | `/api/blogs` | List all blog posts |
| `GET` | `/api/blog/:slug` | Fetch a single blog post by slug |
| `PUT` | `/api/blogs/:id` | Update a blog post by ID |
| `DELETE` | `/api/blogs/:id` | Delete a blog post by ID |

### Careers
| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/careers` | Create a career posting |
| `GET` | `/api/careers` | List all career postings |
| `GET` | `/api/careers/:id` | Fetch a career posting by ID |
| `PUT` | `/api/careers/:id` | Update a career posting by ID |
| `DELETE` | `/api/careers/:id` | Delete a career posting by ID |

## Tech Stack

- **Runtime & Framework:** Node.js (CommonJS), Express `5.2.1`
- **Database & Middleware:** `mysql2` `3.16.3`, `multer` `2.0.2`, `cors` `2.8.6`

## Environment Configuration

```bash
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_db_password
DB_NAME=blog_app
```

## Local Setup

```bash
npm install
npm start
```
