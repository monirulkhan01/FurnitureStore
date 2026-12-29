const messages = {
  bn: {
    brand: 'FurniStore', dashboard: 'ড্যাশবোর্ড', inventory: 'ইনভেন্টরি', customers: 'গ্রাহক', documents: 'নথিপত্র',
    logout: 'লগ আউট', welcome: 'স্বাগতম', overview: 'আজকের সারসংক্ষেপ', items: 'পণ্য', units: 'মোট স্টক',
    customersCount: 'গ্রাহক', lowStock: 'কম স্টক', recentStock: 'সাম্প্রতিক স্টক পরিবর্তন', product: 'পণ্য', change: 'পরিবর্তন',
    note: 'বিবরণ', date: 'তারিখ', name: 'নাম', category: 'ক্যাটাগরি', sku: 'SKU', price: 'মূল্য', stock: 'স্টক', action: 'কাজ',
    addProduct: 'পণ্য যোগ করুন', adjustStock: 'স্টক পরিবর্তন', quantity: 'পরিমাণ (+/-)', save: 'সংরক্ষণ', cancel: 'বাতিল',
    search: 'পণ্য খুঁজুন', addCustomer: 'গ্রাহক যোগ করুন', email: 'ইমেইল', phone: 'ফোন', address: 'ঠিকানা',
    customer: 'গ্রাহক', upload: 'নথি আপলোড', file: 'ফাইল', download: 'ডাউনলোড', uploaded: 'আপলোডের সময়',
    loginTitle: 'আপনার স্টোরে প্রবেশ করুন', username: 'ইউজারনেম', password: 'পাসওয়ার্ড', signIn: 'প্রবেশ করুন',
    loginError: 'ইউজারনেম বা পাসওয়ার্ড সঠিক নয়।', empty: 'এখনও কোনো তথ্য নেই।', all: 'সব', role: 'ভূমিকা',
    inventoryTitle: 'পণ্যের তালিকা', customersTitle: 'গ্রাহক তালিকা', documentsTitle: 'গ্রাহকের নথি',
    stockSaved: 'স্টক ইতিহাসে পরিবর্তনটি সংরক্ষিত হয়েছে।', productSaved: 'পণ্য যোগ হয়েছে।', customerSaved: 'গ্রাহক যোগ হয়েছে।',
    documentSaved: 'নথি আপলোড হয়েছে।', invalidInput: 'দেওয়া তথ্য যাচাই করুন।', notFound: 'তথ্য পাওয়া যায়নি।',
    demoHint: 'ডেমো: admin, business অথবা nusrat / demo123',
    uploadHint: 'PDF, JPG, PNG বা DOCX; সর্বোচ্চ ৮ MB',
    home: 'স্টোর পরিচালনা', greeting: 'আপনার আসবাব ব্যবসার এক নজরের চিত্র।',
    accessDenied: 'এই কাজের অনুমতি নেই।', unknownError: 'কাজটি সম্পন্ন করা যায়নি।'
  },
  en: {
    brand: 'FurniStore', dashboard: 'Dashboard', inventory: 'Inventory', customers: 'Customers', documents: 'Documents',
    logout: 'Log out', welcome: 'Welcome', overview: 'Today at a glance', items: 'Products', units: 'Units in stock',
    customersCount: 'Customers', lowStock: 'Low stock', recentStock: 'Recent stock changes', product: 'Product', change: 'Change',
    note: 'Note', date: 'Date', name: 'Name', category: 'Category', sku: 'SKU', price: 'Price', stock: 'Stock', action: 'Action',
    addProduct: 'Add product', adjustStock: 'Adjust stock', quantity: 'Quantity (+/-)', save: 'Save', cancel: 'Cancel',
    search: 'Search products', addCustomer: 'Add customer', email: 'Email', phone: 'Phone', address: 'Address',
    customer: 'Customer', upload: 'Upload document', file: 'File', download: 'Download', uploaded: 'Uploaded',
    loginTitle: 'Sign in to your store', username: 'Username', password: 'Password', signIn: 'Sign in',
    loginError: 'Username or password is incorrect.', empty: 'Nothing here yet.', all: 'All', role: 'Role',
    inventoryTitle: 'Product inventory', customersTitle: 'Customer directory', documentsTitle: 'Customer documents',
    stockSaved: 'Stock change recorded in history.', productSaved: 'Product added.', customerSaved: 'Customer added.',
    documentSaved: 'Document uploaded.', invalidInput: 'Please check the information provided.', notFound: 'Record not found.',
    demoHint: 'Demo: admin, business, or nusrat / demo123',
    uploadHint: 'PDF, JPG, PNG, or DOCX; up to 8 MB',
    home: 'Store operations', greeting: 'A clear view of your furniture business.',
    accessDenied: 'You do not have permission for this action.', unknownError: 'Could not complete the request.'
  }
};

module.exports = (language, key) => messages[language]?.[key] || messages.en[key] || key;
