import polyglotI18nProvider from 'ra-i18n-polyglot';
import russianMessages from 'ra-language-russian';

const messages = {
    ru: russianMessages,
};

export const i18nProvider = polyglotI18nProvider(
    locale => messages[locale] || messages.ru,
    'ru',
);

export default i18nProvider;
