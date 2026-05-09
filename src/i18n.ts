import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  uz: {
    translation: {
      "nav": {
        "movies": "Kinolar",
        "series": "Seriallar",
        "cartoons": "Multifilmlar",
        "categories": "Kategoriya",
        "login": "Kirish",
        "notifications": "Bildirishnomalar"
      },
      "hero": {
        "badge": "Yangi premyeralar endi bizda!",
        "title": "Eng sara kinolar va seriallar olamiga xush kelibsiz",
        "desc": "Minglab eng so'nggi kinolar, seriallar va multifilmlar — barchasi yuqori sifatda va reklamasiz.",
        "watch": "Tomosha qilish",
        "top": "Top kinolar"
      },
      "search": {
        "placeholder": "Kino, serial yoki aktyorlarni qidiring...",
        "hint": "Qidirish uchun bosing"
      }
    }
  },
  en: {
    translation: {
      "nav": {
        "movies": "Movies",
        "series": "Series",
        "cartoons": "Cartoons",
        "categories": "Categories",
        "login": "Login",
        "notifications": "Notifications"
      },
      "hero": {
        "badge": "New premieres are here!",
        "title": "Welcome to the world of best movies and series",
        "desc": "Thousands of latest movies, series, and cartoons - all in high quality and without ads.",
        "watch": "Watch Now",
        "top": "Top Movies"
      },
      "search": {
        "placeholder": "Search movies, series or actors...",
        "hint": "Press Enter to search"
      }
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'uz',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
