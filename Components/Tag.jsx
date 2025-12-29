function Tag({color='gray', children}){
  const map={ gray:'bg-gray-100 text-gray-700', green:'bg-green-100 text-green-700', blue:'bg-blue-100 text-blue-700', red:'bg-red-100 text-red-700', amber:'bg-amber-100 text-amber-800' };
  return (<span className={`inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium ${map[color]||map.gray}`}>{children}</span>);
}