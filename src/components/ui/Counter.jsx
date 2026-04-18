import React, { useState } from 'react' // Add explicit React import

export default function Contador() {
  const [num, setNum] = useState(0)

  return (
    <div className="flex gap-2 dark:bg-slate-800 bg-white dark:text-slate-200 text-gray-500">
      <p>Contador: {num}</p>
      <button onClick={() => setNum(num + 1)} className="bg-blue-500 text-white px-2 py-1 rounded">+</button>
      <button onClick={() => setNum(num - 1)} className="bg-blue-500 text-white px-2 py-1 rounded">-</button>
    </div>
  )
}