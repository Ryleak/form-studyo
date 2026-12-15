# (id, ad, grup, [kaynak adlari])
L=[
('gogus_ust','Üst göğüs','chest',['Clavicular_head_of_pectoralis_major_muscle']),
('gogus','Göğüs (büyük pektoral)','chest',['Sternocostal_head_of_pectoralis_major_muscle','(Abdominal_part_of_pectoralis_major_muscle)']),
('serratus','Serratus (testere kası)','serratus',['Serratus_anterior_muscle']),
('karin_dis_oblik','Dış oblik (yan karın)','obliques',['External_abdominal_oblique_muscle']),
('karin_duz','Düz karın (karın bölmeleri)','abs',['Rectus_abdominis_muscle','Pyramidalis_muscle']),
('kanat','Kanat (latissimus)','lats',['Latissimus_dorsi_muscle']),
('trapez_ust','Üst trapez','traps_ust',['Ascending_part_of_trapezius_muscle']),
('trapez_orta','Orta trapez','traps_orta',['Transverse_part_of_trapezius_muscle']),
('trapez_alt','Alt trapez','traps_alt',['Descending_part_of_trapezius_muscle']),
('romboid','Romboid','rhomboids',['Rhomboid_major_muscle','Rhomboid_minor_muscle']),
('infraspinatus','İnfraspinatus (döndürücü manşet)','cuff',['Infraspinatus_muscle','Teres_minor_muscle','Supraspinatus_muscle']),
('teres','Teres major','teres',['Teres_major_muscle','Subscapularis_muscle']),
('bel','Bel doğrultucular (erector spinae)','erectors',['Iliocostalis_lumborum_muscle','Iliocostalis_thoracis_muscle','Longissimus_thoracis_muscle','Spinalis_thoracis_muscle','Multifidus_lumborum_muscle','Quadratus_lumborum_muscle']),
('omuz_on','Ön omuz','delt_on',['Clavicular_part_of_deltoid_muscle']),
('omuz_yan','Yan omuz','delt_yan',['Acromial_part_of_deltoid_muscle']),
('omuz_arka','Arka omuz','delt_arka',['Scapular_spinal_part_of_deltoid_muscle']),
('biceps','Biceps','biceps',['Long_head_of_biceps_brachii','Short_head_of_biceps_brachii']),
('brachialis','Brachialis','brachialis',['Brachialis_muscle','Coracobrachialis_muscle']),
('triceps_uzun','Triceps uzun baş','triceps',['Long_head_of_triceps_brachii']),
('triceps_yan','Triceps yan baş','triceps',['Lateral_head_of_triceps_brachii']),
('triceps_ic','Triceps iç baş','triceps',['Medial_head_of_triceps_brachii','Anconeus_muscle']),
('brachioradialis','Brachioradialis (ön kol)','forearms',['Brachioradialis_muscle','Extensor_carpi_radialis_longus','Extensor_carpi_radialis_brevis']),
('onkol_arka','Ön kol açıcılar','forearms',['Extensor_digitorum','Extensor_digiti_minimi','Humeral_head_of_extensor_carpi_ulnaris','Ulnar_head_of_extensor_carpi_ulnaris','Abductor_pollicis_longus','Extensor_pollicis_brevis','Extensor_pollicis_longus','Supinator']),
('onkol_on','Ön kol bükücüler','forearms',['Flexor_carpi_radialis','Palmaris_longus_muscle','Humeral_head_of_flexor_carpi_ulnaris','Ulnar_head_of_flexor_carpi_ulnaris','Humero-ulnar_head_of_flexor_digitorum_superficialis','Radial_head_of_flexor_digitorum_superficialis','Superficial_head_of_pronator_teres','Flexor_digitorum_profundus','Flexor_pollicis_longus']),
('kalca_buyuk','Büyük kalça (gluteus maximus)','glute_max',['Gluteus_maximus_muscle']),
('kalca_orta','Orta kalça (gluteus medius)','glute_med',['Gluteus_medius_muscle','Gluteus_minimus_muscle','Piriformis_muscle']),
('tfl','Tensor fasciae latae','tfl',['Tensor_fasciae_latae']),
('itb','İliotibial bant','bag',['Iliotibial_tract']),
('rektus_femoris','Ön bacak: rectus femoris','quads_rf',['Rectus_femoris_muscle']),
('vastus_lateralis','Ön bacak: vastus lateralis (dış)','quads',['Vastus_lateralis_muscle']),
('vastus_medialis','Ön bacak: vastus medialis (iç)','quads',['Vastus_medialis_muscle']),
('vastus_intermedius','Ön bacak: vastus intermedius','quads',['Vastus_intermedius_muscle']),
('sartorius','Sartorius (terzi kası)','sartorius',['Sartorius_muscle']),
('kalca_bukucu','Kalça bükücü (iliopsoas)','hip_flexors',['Iliacus_muscle','Psoas_major']),
('ic_bacak','İç bacak (adduktörler)','adductors',['Adductor_longus','Adductor_brevis','Pectineus_muscle','Gracilis_muscle']),
('adduktor_magnus','Büyük iç bacak (adductor magnus)','adductors',['Adductor_magnus']),
('biceps_femoris','Arka bacak: biceps femoris (dış)','hamstrings',['Long_head_of_biceps_femoris','Short_head_of_biceps_femoris']),
('semitendinosus','Arka bacak: semitendinosus','hamstrings',['Semitendinosus_muscle']),
('semimembranosus','Arka bacak: semimembranosus','hamstrings',['Semimembranosus_muscle']),
('baldir','Baldır (gastroknemius)','gastro',['Lateral_head_of_gastrocnemius','Medial_head_of_gastrocnemius','Calcaneal_tendon','Plantaris_muscle']),
('soleus','Soleus','soleus',['Soleus_muscle','Flexor_hallucis_longus','Flexor_digitorum_longus','Popliteus_muscle','Tibialis_posterior_muscle']),
('tibialis','Kaval önü (tibialis anterior)','tibialis',['Tibialis_anterior_muscle']),
('peroneus','Baldır yan (peroneus)','peroneus',['Fibularis_longus_muscle','Fibularis_brevis_muscle','Extensor_digitorum_longus','Extensor_hallucis_longus','Fibularis_tertius_muscle']),
('boyun_on','Boyun önü (SCM)','neck',['Sternocleidomastoid_muscle','Sternohyoid_muscle','Omohyoid_muscle','Sternothyroid_muscle','Scalenus_anterior_muscle','Scalenus_medius_muscle','Scalenus_posterior_muscle']),
('boyun_arka','Boyun arkası','neck',['Splenius_capitis_muscle','Levator_scapulae','Splenius_colli_muscle']),
('gogus_kucuk','Küçük göğüs','deep',['Pectoralis_minor_muscle','Subclavius_muscle']),
('karin_ic_oblik','İç oblik','deep_abs',['Internal_abdominal_oblique_muscle']),
]
KEMIK=['Tibia','Fibula','Patella','Clavicle','Hip_bone','Femur','Ulna','Radius','Humerus','Scapula']
KEMIKORTA=['Sacrum','Body_of_sternum','Manubrium_of_sternum','Vertebra_L4','Vertebra_L5']
if __name__=='__main__':
    from ortakla import *
    for i in L:
        for n in i[3]:
            if n+'l' not in K: print('YOK',n,[a for a in K if n.split('_muscle')[0] in a][:6])
    for n in KEMIK:
        if n+'l' not in I: print('YOK',n)
    print([a for a in I if 'stern' in a.lower() and I[a]['n']>100],[a for a in I if a.startswith('Vertebra_L') or a.startswith('Sacr')][:8],[a for a in K if 'igament' in a and 'nuch' in a.lower() or 'alba' in a])
