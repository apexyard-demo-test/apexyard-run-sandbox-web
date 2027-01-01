# Container for the ApexYard works check. The launcher sends the archive of one commit.
# Registry start: npm start. The page listens on port 3001.
FROM node:22-bookworm-slim
WORKDIR /app
COPY . .
RUN npm test && chown -R node:node /app
USER node
EXPOSE 3001
CMD ["npm", "start"]
