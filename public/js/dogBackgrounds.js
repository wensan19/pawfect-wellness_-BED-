/**
 * public/js/dogBackgrounds.js
 * Maps dog_breed string (from API) -> image path in /public/images/dogs
 * (We keep this separate so dogs.js stays clean.)
 */
function getDogBgUrl(breed) {
  const key = String(breed || "")
    .trim()
    .toLowerCase();

  // NOTE: initTables uses "Huskey" (typo), so support both.
  const map = {
    "shiba inu": "images/dogs/1.png",
    corgi: "images/dogs/2.png",
    beagle: "images/dogs/3.png",
    "golden retriever": "images/dogs/4.png",
    "border collie": "images/dogs/5.png",
    poodle: "images/dogs/6.png",
    huskey: "images/dogs/7.png",
    husky: "images/dogs/7.png",
    samoyed: "images/dogs/8.png",
    snoopy: "images/dogs/9.png",
  };

  return map[key] || "";
}
