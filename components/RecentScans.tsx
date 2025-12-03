import React from 'react';

const RecentScans: React.FC = () => {
  const scans = [
    {
      id: 1,
      title: "Healthy Cassava",
      date: "May 20, 2024",
      // Wikimedia Commons: Manihot esculenta
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Manihot_esculenta_dsc07325.jpg/640px-Manihot_esculenta_dsc07325.jpg",
      status: "healthy"
    },
    {
      id: 2,
      title: "Mosaic Disease",
      date: "May 18, 2024",
      // Wikimedia Commons: Cassava Mosaic Virus symptoms
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Cassava_mosaic_virus.jpg/640px-Cassava_mosaic_virus.jpg",
      status: "disease"
    },
    {
      id: 3,
      title: "Huckleberry",
      date: "May 15, 2024",
      // Wikimedia Commons: Solanum scabrum (Garden Huckleberry/Njamarjama)
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/Solanum_scabrum_flower.jpg/640px-Solanum_scabrum_flower.jpg",
      status: "healthy"
    }
  ];

  return (
    <div className="mt-8">
      <h2 className="text-[#1A3C23] text-xl font-bold mb-4">Recent Scans</h2>
      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {scans.map((scan) => (
          <div key={scan.id} className="min-w-[160px] relative rounded-2xl overflow-hidden shadow-md aspect-[4/5] group">
            <img src={scan.image} alt={scan.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
              <p className="text-white font-bold text-sm">{scan.title}</p>
              <p className="text-white/80 text-xs">{scan.date}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentScans;