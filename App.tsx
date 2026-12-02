
import React, { useRef, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

// ==========================================
// 1. TYPES
// ==========================================

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

// ==========================================
// 2. DONNEES INITIALES
// ==========================================

const depensesInitiales: Depense[] = [
  {
    id: 1,
    libelle: 'Cahier',
    montant: 35,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 2,
    libelle: 'Transport',
    montant: 20,
    categorie: 'Transport',
    validee: false,
  },
  {
    id: 3,
    libelle: 'Livre',
    montant: 120,
    categorie: 'Cours',
    validee: true,
  },
  {
    id: 4,
    libelle: 'Café',
    montant: 15,
    categorie: 'Vie',
    validee: false,
  },
];

const BUDGET = 200;

// ==========================================
// 3. COMPOSANT PRINCIPAL
// ==========================================

export default function App() {

  // Tableau des dépenses
  const [depenses, setDepenses] =
    useState<Depense[]>(depensesInitiales);

  // Champs du formulaire
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');

  // Catégorie sélectionnée
  const [categorie, setCategorie] =
    useState<Categorie>('Cours');

  // Message d'erreur
  const [erreur, setErreur] = useState('');

  // Mode ajout ou modification
  const [editingId, setEditingId] =
    useState<number | null>(null);

  // Filtre
  const [filtre, setFiltre] =
    useState<Filtre>('Toutes');

  // Identifiant unique
  const prochainId = useRef(5);
  const reinitialiserFormulaire = () => {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setEditingId(null);
    setErreur('');
  };
  const ajouter = () => {

    const libelleNettoye = libelle.trim();

    if (libelleNettoye.length === 0) {
      setErreur('Veuillez saisir un libellé.');
      return;
    }
    const montantTexte = montant.trim();
if (montantTexte.length === 0) {
      setErreur('Veuillez saisir un montant.');
      return;
    }
    const montantNormalise = montantTexte.replace(',', '.');
    const formatValide = /^\d+(\.\d{1,2})?$/.test(
      montantNormalise
    );

    if (!formatValide) {
      setErreur(
        'Montant invalide : maximum deux chiffres après la virgule.'
      );
      return;
    }

    const montantNombre = Number(montantNormalise);

    if (!Number.isFinite(montantNombre)) {
      setErreur('Le montant doit être un nombre valide.');
      return;
    }

    if (montantNombre <= 0) {
      setErreur('Le montant doit être supérieur à zéro.');
      return;
    }

    // --------------------------------------
    // MODE MODIFICATION
    // --------------------------------------

    if (editingId !== null) {

      setDepenses(avant =>
        avant.map(d =>
          d.id === editingId
            ? {
                ...d,
                libelle: libelleNettoye,
                montant: montantNombre,
                categorie: categorie,
              }
            : d
        )
      );

      reinitialiserFormulaire();
      return;
    }

    // --------------------------------------
    // MODE AJOUT
    // --------------------------------------

    const nouvelleDepense: Depense = {
      id: prochainId.current,
      libelle: libelleNettoye,
      montant: montantNombre,
      categorie: categorie,
      validee: false,
    };

    prochainId.current++;

    setDepenses(avant => [
      ...avant,
      nouvelleDepense,
    ]);

    reinitialiserFormulaire();
  };

  // ==========================================
  // 6. VALIDER / REMETTRE EN ATTENTE
  // ==========================================

  const changerStatut = (id: number) => {

    setDepenses(avant =>
      avant.map(d =>
        d.id === id
          ? { ...d, validee: !d.validee }
          : d
      )
    );
  };

  // ==========================================
  // 7. SUPPRIMER UNE DEPENSE
  // ==========================================

  const supprimer = (id: number) => {

    setDepenses(avant =>
      avant.filter(d => d.id !== id)
    );

    // Si on supprime la dépense en cours
    // de modification, on quitte ce mode.
    if (editingId === id) {
      reinitialiserFormulaire();
    }
  };

  // ==========================================
  // 8. MODIFIER UNE DEPENSE
  // ==========================================

  const modifier = (depense: Depense) => {

    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);

    setEditingId(depense.id);
    setErreur('');
  };

  // ==========================================
  // 9. STATISTIQUES GENERALES
  // ==========================================

  const total = depenses.reduce(
    (somme, d) => somme + d.montant,
    0
  );

  const montantValide = depenses
    .filter(d => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const montantAttente = depenses
    .filter(d => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const budgetRestant = BUDGET - total;

  const nombreDepenses = depenses.length;

  // ==========================================
  // 10. FILTRER LES DEPENSES
  // ==========================================

  const depensesAffichees =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter(d => !d.validee);

  // ==========================================
  // 11. FORMATAGE DES MONTANTS
  // ==========================================

  const formatMontant = (valeur: number) =>
    `${valeur.toFixed(2)} MAD`;

  // ==========================================
  // 12. AFFICHAGE
  // ==========================================

  return (

    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >

      <FlatList
        data={depensesAffichees}
        keyExtractor={item => String(item.id)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.contenu}
        ListHeaderComponent={

          <View>

            {/* TITRE */}

            <Text style={styles.titre}>
              CampusBudget
            </Text>

            <Text style={styles.sousTitre}>
              Mes dépenses étudiantes
            </Text>

            {/* STATISTIQUES */}

            <View style={styles.statistiques}>

              <Text style={styles.statTitre}>
                Statistiques générales
              </Text>

              <Text style={styles.statTexte}>
                Nombre de dépenses : {nombreDepenses}
              </Text>

              <Text style={styles.statTexte}>
                Total : {formatMontant(total)}
              </Text>

              <Text style={styles.statTexte}>
                Montant validé : {formatMontant(montantValide)}
              </Text>

              <Text style={styles.statTexte}>
                Montant en attente : {formatMontant(montantAttente)}
              </Text>

              {budgetRestant >= 0 ? (

                <Text style={styles.budgetPositif}>
                  Budget restant : {formatMontant(budgetRestant)}
                </Text>

              ) : (

                <Text style={styles.budgetNegatif}>
                  Budget dépassé de {formatMontant(Math.abs(budgetRestant))}
                </Text>

              )}

            </View>

            {/* FORMULAIRE */}

            <View style={styles.formulaire}>

              <Text style={styles.formTitre}>
                {editingId !== null
                  ? 'Modifier une dépense'
                  : 'Ajouter une dépense'}
              </Text>

              {/* LIBELLE */}

              <Text style={styles.label}>
                Libellé
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Exemple : Cahier"
                value={libelle}
                onChangeText={setLibelle}
              />

              {/* MONTANT */}

              <Text style={styles.label}>
                Montant (MAD)
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Exemple : 35 ou 12,5"
                value={montant}
                onChangeText={setMontant}
                keyboardType="decimal-pad"
              />

              {/* CATEGORIE */}

              <Text style={styles.label}>
                Catégorie
              </Text>

              <View style={styles.categories}>

                {(['Cours', 'Transport', 'Vie'] as Categorie[]).map(cat => (

                  <Pressable
                    key={cat}
                    style={[
                      styles.boutonCategorie,
                      categorie === cat && styles.categorieActive,
                    ]}
                    onPress={() => setCategorie(cat)}
                  >

                    <Text
                      style={[
                        styles.texteCategorie,
                        categorie === cat && styles.texteCategorieActive,
                      ]}
                    >
                      {cat}
                    </Text>

                  </Pressable>

                ))}

              </View>

              {/* MESSAGE ERREUR */}

              {erreur !== '' && (

                <Text style={styles.erreur}>
                  {erreur}
                </Text>

              )}

              {/* AJOUTER / ENREGISTRER */}

              <Pressable
                style={styles.boutonPrincipal}
                onPress={ajouter}
              >

                <Text style={styles.texteBouton}>
                  {editingId !== null ? 'Enregistrer' : 'Ajouter'}
                </Text>

              </Pressable>

              {/* ANNULER MODIFICATION */}

              {editingId !== null && (

                <Pressable
                  style={styles.boutonAnnuler}
                  onPress={reinitialiserFormulaire}
                >

                  <Text style={styles.texteBoutonAnnuler}>
                    Annuler
                  </Text>

                </Pressable>

              )}

            </View>

            {/* FILTRES */}

            <Text style={styles.titreListe}>
              Liste des dépenses
            </Text>

            <View style={styles.filtres}>

              {(['Toutes', 'En attente'] as Filtre[]).map(f => (

                <Pressable
                  key={f}
                  style={[
                    styles.boutonFiltre,
                    filtre === f && styles.filtreActif,
                  ]}
                  onPress={() => setFiltre(f)}
                >

                  <Text
                    style={[
                      styles.texteFiltre,
                      filtre === f && styles.texteFiltreActif,
                    ]}
                  >
                    {f}
                  </Text>

                </Pressable>

              ))}

            </View>

          </View>
        }

        // LISTE VIDE

        ListEmptyComponent={

          <Text style={styles.listeVide}>
            Aucune dépense à afficher.
          </Text>

        }

        // CARTES DES DEPENSES

        renderItem={({ item }) => (

          <View style={styles.carte}>

            <Text style={styles.nomDepense}>
              {item.libelle}
            </Text>

            <Text style={styles.montantDepense}>
              {formatMontant(item.montant)}
            </Text>

            <Text style={styles.infoDepense}>
              Catégorie : {item.categorie}
            </Text>

            <Text
              style={[
                styles.statut,
                item.validee
                  ? styles.statutValide
                  : styles.statutAttente,
              ]}
            >
              {item.validee ? 'Validée' : 'En attente'}
            </Text>

            {/* ACTIONS */}

            <View style={styles.actions}>

              <Pressable
                style={styles.boutonAction}
                onPress={() => changerStatut(item.id)}
              >

                <Text style={styles.texteAction}>
                  {item.validee ? 'Remettre en attente' : 'Valider'}
                </Text>

              </Pressable>

              <Pressable
                style={styles.boutonModifier}
                onPress={() => modifier(item)}
              >

                <Text style={styles.texteAction}>
                  Modifier
                </Text>

              </Pressable>

              <Pressable
                style={styles.boutonSupprimer}
                onPress={() => supprimer(item.id)}
              >

                <Text style={styles.texteAction}>
                  Supprimer
                </Text>

              </Pressable>

            </View>

          </View>

        )}

      />

    </KeyboardAvoidingView>

  );
}

// ==========================================
// 13. STYLES
// ==========================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#F2F6FC',
  },

  contenu: {
    padding: 20,
    paddingBottom: 40,
  },

  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#003796',
    textAlign: 'center',
    marginTop: 20,
  },

  sousTitre: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
  },

  statistiques: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderLeftWidth: 5,
    borderLeftColor: '#003796',
  },

  statTitre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003796',
    marginBottom: 10,
  },

  statTexte: {
    fontSize: 15,
    marginBottom: 7,
    color: '#333',
  },

  budgetPositif: {
    color: 'green',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  },

  budgetNegatif: {
    color: 'red',
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 5,
  },

  formulaire: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },

  formTitre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#003796',
    marginBottom: 15,
  },

  label: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 7,
    color: '#333',
  },

  input: {
    borderWidth: 1,
    borderColor: '#CCD5E5',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#FAFCFF',
  },

  categories: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 15,
  },

  boutonCategorie: {
    flex: 1,
    padding: 11,
    borderRadius: 8,
    backgroundColor: '#E8EEF8',
    alignItems: 'center',
  },

  categorieActive: {
    backgroundColor: '#003796',
  },

  texteCategorie: {
    color: '#003796',
    fontWeight: 'bold',
    fontSize: 13,
  },

  texteCategorieActive: {
    color: '#FFFFFF',
  },

  erreur: {
    color: 'red',
    marginBottom: 12,
    fontSize: 14,
  },

  boutonPrincipal: {
    backgroundColor: '#003796',
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
  },

  texteBouton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  boutonAnnuler: {
    padding: 12,
    alignItems: 'center',
    marginTop: 5,
  },

  texteBoutonAnnuler: {
    color: '#555',
    fontWeight: 'bold',
  },

  titreListe: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#003796',
    marginBottom: 12,
  },

  filtres: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },

  boutonFiltre: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#E1E9F5',
    alignItems: 'center',
  },

  filtreActif: {
    backgroundColor: '#003796',
  },

  texteFiltre: {
    color: '#003796',
    fontWeight: 'bold',
  },

  texteFiltreActif: {
    color: '#FFFFFF',
  },

  carte: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#DCE4F0',
  },

  nomDepense: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#003796',
  },

  montantDepense: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },

  infoDepense: {
    color: '#666',
    marginTop: 5,
  },

  statut: {
    fontWeight: 'bold',
    marginTop: 7,
  },

  statutValide: {
    color: 'green',
  },

  statutAttente: {
    color: '#D68B00',
  },

  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 12,
  },

  boutonAction: {
    backgroundColor: '#003796',
    padding: 9,
    borderRadius: 7,
  },

  boutonModifier: {
    backgroundColor: '#168B75',
    padding: 9,
    borderRadius: 7,
  },

  boutonSupprimer: {
    backgroundColor: '#D93636',
    padding: 9,
    borderRadius: 7,
  },

  texteAction: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },

  listeVide: {
    textAlign: 'center',
    color: '#777',
    fontSize: 16,
    padding: 25,
  },

});
