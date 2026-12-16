## Quick start

**Requirements:** Docker Desktop (with Docker Compose v2) must be running on the computer to start
the backend.

1. Unzip the project and open a terminal in the project root (the folder with `docker-compose.yaml`).
2. Check that there is a file called `.env` in the project root and one in /Frontend. **It is already
included in the delivered zip.**

3. Run this in terminal from root to start the backend:
```bash
docker compose up -d --build
```
4. This will move you to the correct directory, and start the frontend there:
```bash
cd Frontend; npm install; npm run dev
```
Funker ikke dette, så må hver kommando kjøres en av gangen


5. Open http://localhost:5173 and you can log in with `demo@lifeos.no` / `demo1234`or create a user
with email/password or google. Login does not give you anything at this moment, but was intended for 
when we add more features like saved/liked apartments for a user that is looking at options, but not
yet decided.