// Shared with the CMS bootstrap and its tests. Preview mode never uses Git Gateway.
function isSummerCmsPreview(location) {
  return /^deploy-preview-\d+--[a-z0-9-]+\.netlify\.app$/i.test(location.hostname) ||
    new URLSearchParams(location.search).get('preview') === 'summer-program';
}

function cmsConfiguration(base, preview) {
  if (!preview) return { ...base, load_config_file: false };
  const collection = base.collections.find(item => item.name === 'config');
  const file = collection.files.find(item => item.name === 'summer-program');
  return {
    ...base,
    load_config_file: false,
    backend: { name: 'test-repo', login: false },
    publish_mode: 'simple',
    collections: [{ ...collection, label: 'Summer Program preview', files: [{ ...file, label: 'Summer Program — temporary preview' }] }],
  };
}

module.exports = { isSummerCmsPreview, cmsConfiguration };
