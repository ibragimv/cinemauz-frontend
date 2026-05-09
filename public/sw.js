self.addEventListener('push', function(event) {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: '/intro_bg.png', // Logo bo'lsa o'shani qo'yish kerak
      badge: '/intro_bg.png',
      data: {
        url: data.data?.movieId ? `/movie/${data.data.movieId}` : '/notifications'
      }
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data.url)
  );
});
