FROM nginx:latest

COPY MenuView.html /usr/share/nginx/html/
COPY OrdersView.html /usr/share/nginx/html/

COPY style /usr/share/nginx/html/style/
COPY fonts /usr/share/nginx/html/fonts/
COPY scripts /usr/share/nginx/html/scripts/
COPY assets /usr/share/nginx/html/assets/

COPY nginx.conf /etc/nginx/conf.d/default.conf