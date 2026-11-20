import type { SettingsKey } from './en'

export const settingsAr: Record<SettingsKey, string> = {
  'settings.eyebrow': 'الإعدادات',
  'settings.title': 'اجعل المساحة على مقاسك',
  'settings.subtitle':
    'المظهر واللغة والحركة وتحكم كامل في البيانات المحفوظة في هذا المتصفح.',
  'settings.localNote':
    'كل الإعدادات والبيانات تبقى في هذا المتصفح. لا حساب ولا خادم ولا مدفوعات متصلة.',

  'settings.appearance.title': 'المظهر واللغة',
  'settings.appearance.subtitle': 'التفضيلات تُحفظ محلياً وتُطبّق فوراً.',

  'settings.theme.label': 'المظهر',
  'settings.theme.hint': 'الداكن هو الافتراضي. «النظام» يتبع إعداد جهازك.',
  'settings.theme.dark': 'داكن',
  'settings.theme.light': 'فاتح',
  'settings.theme.system': 'النظام',

  'settings.language.label': 'اللغة',
  'settings.language.hint': 'يبدّل لغة الواجهة واتجاه النص فوراً.',
  'settings.language.en': 'English',
  'settings.language.ar': 'العربية',

  'settings.motion.label': 'الحركة',
  'settings.motion.hint': 'تقليل الرسوم والانتقالات في كل المساحة.',
  'settings.motion.system': 'اتّباع النظام',
  'settings.motion.reduce': 'تقليل الحركة',
  'settings.motion.effectiveReduce': 'تقليل الحركة مفعّل الآن.',
  'settings.motion.effectiveFull': 'الحركة الكاملة مفعّلة الآن.',

  'settings.data.title': 'بيانات المساحة',
  'settings.data.subtitle': 'صدّر نسخة احتياطية، استعدها، أو ارجع إلى الإعدادات الافتراضية.',
  'settings.data.export': 'تصدير مساحة العمل JSON',
  'settings.data.exportHint':
    'المكتبة والخبرة والمهارات المنشورة والمراجعات والتصويتات. لمسودات المنشئ تصدير خاص داخل المنشئ.',
  'settings.data.exportSuccess': 'تم تصدير المساحة.',
  'settings.data.exportFailed': 'التنزيل غير متاح في هذا المتصفح.',
  'settings.data.import': 'استيراد مساحة عمل JSON',
  'settings.data.importHint':
    'ملف SkillForge صالح يستبدل المساحة الحالية. الملفات غير الصالحة لا تغيّر شيئاً.',
  'settings.data.importLabel': 'اختر ملف JSON لمساحة العمل',
  'settings.data.importing': 'جارٍ قراءة الملف…',
  'settings.data.importSuccess': 'تم استيراد المساحة: {saved} مهارة محفوظة، {reviews} مراجعة.',
  'settings.data.importErrors.empty': 'الملف فارغ.',
  'settings.data.importErrors.json': 'الملف ليس JSON صالحاً.',
  'settings.data.importErrors.version': 'هذا التصدير يستخدم إصدار مخطط غير مدعوم.',
  'settings.data.importErrors.shape': 'الملف تنقصه حقول مساحة عمل أو يحتوي حقولاً غير صالحة.',
  'settings.data.reset': 'تصفير بيانات المساحة',
  'settings.data.resetHint':
    'يزيل المهارات المحفوظة وتغييرات الخبرة والمراجعات والتصويتات والمهارات المنشورة ومسودات المنشئ. تُحفظ تفضيلات المظهر واللغة.',
  'settings.data.resetTitle': 'تصفير بيانات المساحة؟',
  'settings.data.resetBody':
    'سيعيد هذا إعدادات العرض الافتراضية ويحذف كل ما أضفته محلياً. لا يمكن التراجع.',
  'settings.data.resetConfirm': 'تصفير البيانات',
  'settings.data.resetCancel': 'إلغاء',
  'settings.data.resetDone': 'تم تصفير المساحة إلى الافتراضيات.',

  'settings.storage.title': 'محفوظ في هذا المتصفح',
  'settings.storage.body':
    'مفتاح المساحة هو {key}. مسح تخزين المتصفح يزيله — صدّر نسخة أولاً إذا أردت الاحتفاظ بها.',
}
