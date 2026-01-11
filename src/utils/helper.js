module.exports.pick = (obj, keys) => {
  const output = {};
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    output[key] = obj[key];
  }
  return output;
};
