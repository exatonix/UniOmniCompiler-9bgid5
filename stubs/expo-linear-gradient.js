// Stub for expo-linear-gradient when package resolution fails
const React = require('react');
const { View } = require('react-native');

const LinearGradient = ({ children, colors, style, start, end, locations, ...props }) =>
  React.createElement(View, { style: [{ backgroundColor: (colors && colors[0]) || '#000' }, style], ...props }, children);

module.exports = {
  LinearGradient,
  default: LinearGradient,
};
