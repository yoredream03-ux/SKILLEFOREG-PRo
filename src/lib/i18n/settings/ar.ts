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
    'ملف SkillForge صالح يُعرض ملخصه قبل أن يستبدل المساحة الحالية. الملفات غير الصالحة لا تغيّر شيئاً.',
  'settings.data.importLabel': 'اختر ملف JSON لمساحة العمل',
  'settings.data.importing': 'جارٍ قراءة الملف…',
  'settings.data.importSuccess': 'تم استيراد المساحة: {saved} مهارة محفوظة، {reviews} مراجعة.',
  'settings.data.importErrors.empty': 'الملف فارغ.',
  'settings.data.importErrors.json': 'الملف ليس JSON صالحاً.',
  'settings.data.importErrors.version': 'هذا التصدير يستخدم إصدار مخطط غير مدعوم.',
  'settings.data.importErrors.shape': 'الملف تنقصه حقول مساحة عمل أو يحتوي حقولاً غير صالحة.',
  'settings.data.importErrors.size': 'حجم الملف أكبر من حد الاستيراد 5 ميغابايت.',
  'settings.data.importErrors.limits':
    'يتجاوز الملف حدود المساحة (50 مهارة منشورة أو 100 مراجعة محلية).',
  'settings.data.importFile': 'الملف: {name} ({size})',
  'settings.data.importConfirmTitle': 'استبدال مساحة العمل هذه؟',
  'settings.data.importConfirmBody':
    'راجع البيانات القادمة قبل أن تستبدل مساحتك الحالية. تُحفظ نسخة احتياطية محلية أولاً.',
  'settings.data.importConfirmSummary':
    'القادم: {saved} مهارة محفوظة، {skills} مهارة منشورة، {reviews} مراجعة.',
  'settings.data.importConfirmHint':
    'تُحفظ مساحتك الحالية محلياً. يمكنك التراجع فوراً بعد الاستيراد.',
  'settings.data.importConfirm': 'استبدال المساحة',
  'settings.data.importCancel': 'إلغاء',
  'settings.data.backupFailed': 'تعذّر إنشاء نسخة احتياطية آمنة. أُلغي الاستيراد وبقيت بياناتك كما هي.',
  'settings.data.saveFailed':
    'تعذّر الحفظ في هذا المتصفح. بياناتك المحفوظة لم تتغير؛ حرّر مساحة التخزين أو اسمح ببيانات الموقع ثم أعد المحاولة.',
  'settings.data.restoreFailed': 'تعذّرت قراءة هذه النسخة الاحتياطية من المتصفح.',
  'settings.data.restoreInvalid': 'هذه النسخة الاحتياطية تالفة ولم تُستعد.',
  'settings.data.deleteFailed': 'تعذّر حذف هذه النسخة الاحتياطية من المتصفح.',
  'settings.data.deleteAllFailed': 'تعذّر حذف كل النسخ الاحتياطية من المتصفح.',
  'settings.data.restoreSuccess': 'تم استعادة النسخة الاحتياطية.',
  'settings.data.backupDeleted': 'تم حذف النسخة الاحتياطية.',
  'settings.data.backupsDeleted': 'تم حذف كل النسخ الاحتياطية المحلية.',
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

  'settings.backups.title': 'النسخ الاحتياطية المحلية',
  'settings.backups.body':
    'كل استيراد مؤكد يحفظ نسخة أولاً. استعد أي نسخة من أحدث ثلاث دون انتظار رسالة التراجع.',
  'settings.backups.empty': 'لا توجد نسخ احتياطية محلية بعد. استورد مساحة عمل لإنشاء واحدة.',
  'settings.backups.restore': 'استعادة',
  'settings.backups.delete': 'حذف',
  'settings.backups.deleteAll': 'حذف كل النسخ',
  'settings.backups.restoreTitle': 'استعادة هذه النسخة؟',
  'settings.backups.restoreBody':
    'تُحفظ المساحة الحالية أولاً، ثم تُستبدل بالنسخة المحددة.',
  'settings.backups.restoreHint':
    'تُستعاد فقط نسخ SkillForge الصالحة. يمكنك التراجع فوراً بعد الاستعادة.',
  'settings.backups.restoreConfirm': 'استعادة النسخة',
  'settings.backups.deleteTitle': 'حذف هذه النسخة الاحتياطية؟',
  'settings.backups.deleteBody':
    'ستُزال هذه اللقطة من هذا المتصفح. مساحة العمل الحالية لن تتأثر.',
  'settings.backups.deleteAllTitle': 'حذف كل النسخ الاحتياطية المحلية؟',
  'settings.backups.deleteAllBody':
    'ستُزال كل لقطات بيانات التطبيق المحفوظة. مساحة العمل الحالية لن تتأثر.',
  'settings.backups.deleteConfirm': 'حذف النسخة',
  'settings.backups.deleteAllConfirm': 'حذف الكل',
  'settings.backups.count': 'ستُزال {count} لقطات.',
}
