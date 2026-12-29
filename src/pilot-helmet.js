import * as T from 'three';

// Original Five Cats flight helmets: identity through both silhouette and color.
const HELMETS = {
  bia: { style: 'command-crest', width: 0.22, height: 0.18, length: 0.5, sweep: 0.2 },
  bob: { style: 'shield-guard', width: 0.31, height: 0.34, length: 0.42, sweep: 0 },
  christopher: { style: 'heavy-twin-plate', width: 0.34, height: 0.27, length: 0.65, sweep: 0.1 },
  calvin: { style: 'arcane-fin', width: 0.15, height: 0.39, length: 0.31, sweep: 0.35 },
  jenifer: { style: 'interceptor-foil', width: 0.19, height: 0.16, length: 0.76, sweep: 0.48 },
};

export function createPilotHelmet(profile, grade = 0) {
  const design = HELMETS[profile.id] ?? HELMETS.bia;
  const helmet = new T.Group();
  helmet.name = 'pilot-helmet-' + profile.id;
  helmet.userData = { helmetGrade: grade, helmetStyle: design.style };
  const shell = new T.MeshStandardMaterial({ color: '#263441', metalness: 0.72, roughness: 0.34 });
  const trim = new T.MeshStandardMaterial({
    color: profile.color,
    metalness: 0.5,
    roughness: 0.3,
    emissive: profile.color,
    emissiveIntensity: grade >= 3 ? 0.35 : 0.08,
  });
  const plate = (name, material, size, position, angle = 0) => {
    const mesh = new T.Mesh(new T.BoxGeometry(...size), material);
    mesh.name = name;
    mesh.position.set(...position);
    mesh.rotation.z = angle;
    helmet.add(mesh);
    return mesh;
  };
  // Face is +Z: retain the face, eyes, muzzle and ear tips unobstructed.
  const back = new T.Mesh(new T.SphereGeometry(1, 24, 12, Math.PI, Math.PI, 0.44, 2.05), shell);
  back.name = 'helmet-rear-shell';
  back.scale.set(0.86, 0.71, 0.69);
  helmet.add(back);
  plate('helmet-brow-band', shell, [0.83, 0.12, 0.16], [0, 0.43, 0.43]);
  plate('helmet-brow-trim', trim, [0.7, 0.035, 0.04], [0, 0.45, 0.52]);
  for (const side of [-1, 1]) {
    plate(
      'helmet-' + design.style + '-' + side,
      shell,
      [design.width, design.height, design.length],
      [side * 0.78, 0.13, -0.08],
      -side * design.sweep,
    );
    plate(
      'helmet-identity-color',
      trim,
      [0.08, design.height * 0.79, 0.28],
      [side * 0.92, 0.14, 0.01],
    );
    if (grade >= 1)
      plate('helmet-mk2-temple', trim, [0.13, 0.07, 0.46], [side * 0.77, 0.31, -0.02]);
    if (grade >= 2)
      plate('helmet-mk3-armor', shell, [0.2, 0.23, 0.38], [side * 0.75, -0.13, -0.19]);
    if (grade >= 3) plate('helmet-mk4-rail', trim, [0.13, 0.09, 0.48], [side * 0.34, 0.58, -0.21]);
    if (grade >= 4)
      plate('helmet-mk5-crest', trim, [0.17, 0.13, 0.25], [side * 0.15, 0.56, 0.32], side * 0.25);
  }
  // A different forehead insignia / sensor arrangement complements each side profile.
  const ridge = plate(
    'helmet-signature-' + design.style,
    trim,
    [design.width, 0.12, design.length],
    [0, 0.6, -0.09],
  );
  ridge.rotation.x = design.sweep;
  return helmet;
}
