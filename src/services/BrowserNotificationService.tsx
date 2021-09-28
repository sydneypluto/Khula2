/**
 * Class to handle the browser notification services
 */
export default class BrowserNotificationService {
  private static notificationCount: number = 0;
  static adjustCount(count: number) {
    const prevCount = Number(this.notificationCount);
    this.notificationCount += count;
    const favicon: any = document.getElementById('favicon') ?? {};
    const appleFavicon: any = document.getElementById('apple-favicon') ?? {};
    const title = (document.title ?? '').replace(`(${prevCount}) `, '');
    if (this.notificationCount > 0) {
      favicon.href = '/favicon-badge.svg';
      appleFavicon.href = '/favicon-badge.svg';
      document.title = `(${this.notificationCount}) ${title}`;
    } else {
      favicon.href = '/favicon.svg';
      appleFavicon.href = '/favicon.svg';
      document.title = title;
      this.notificationCount = 0;
    }
  }
  static addCount(count: number) {
    const value = Math.abs(count);
    this.adjustCount(value);
  }
  static subtractCount(count: number) {
    const value = -1 * Math.abs(count);
    this.adjustCount(value);
  }
  static showBadgeIcon() {
    const favicon: any = document.getElementById('favicon') ?? {};
    const appleFavicon: any = document.getElementById('apple-favicon') ?? {};
    favicon.href = '/favicon-badge.svg';
    appleFavicon.href = '/favicon-badge.svg';
  }
  static hideBadgeIfNoCount() {
    if (this.notificationCount === 0) {
      const favicon: any = document.getElementById('favicon') ?? {};
      const appleFavicon: any = document.getElementById('apple-favicon') ?? {};
      favicon.href = '/favicon.svg';
      appleFavicon.href = '/favicon.svg';
    }
  }
}
