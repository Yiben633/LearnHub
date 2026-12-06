FROM node:24-alpine AS build
WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_PUBLISHABLE_KEY
ARG VITE_AUTH_RECOVERY_ENABLED=false
ARG VITE_AUTH_PROFILE_CODE_ENABLED=false
ARG VITE_AUTH_EMAIL_OTP_LENGTH=6
ARG VITE_AUTH_EMAIL_INBOX=
RUN node --input-type=module -e '\
  const url = URL.parse(process.env.VITE_SUPABASE_URL || ""); \
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || ""; \
  if (!url || url.protocol !== "https:" || url.href !== url.origin + "/" || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) { \
    console.error("Supply an HTTPS Supabase origin and an sb_publishable_ key at build time."); \
    process.exit(1); \
  }' && npm run build

FROM nginx:alpine
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
USER nginx
EXPOSE 8080
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
