FROM node:23-alpine3.19

ENV NEXTJS_ROOT /var/www/cliniphai
WORKDIR $NEXTJS_ROOT

COPY package*.json ./

RUN npm install --legacy-peer-deps

COPY . $NEXTJS_ROOT

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

EXPOSE 4200

CMD ["npm", "run", "dev"]
