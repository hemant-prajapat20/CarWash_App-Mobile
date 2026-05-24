const fs = require('fs');
let content = fs.readFileSync('c:/car wash mobile app/app/(vendor)/reports.tsx', 'utf8');

content = content.replace(
  `{activeTab === 'all' && (
            <View className="space-y-6">
              {/* Revenue Growth chart */}`,
  `<View className="space-y-6">
            {(activeTab === 'all' || activeTab === 'revenue') && (
              {/* Revenue Growth chart */}`
);

content = content.replace(
  `              {/* Channel Split Card (Online vs Cash) */}`,
  `            )}

            {activeTab === 'all' && (
              <>
              {/* Channel Split Card (Online vs Cash) */}`
);

content = content.replace(
  `                  </View>
                </ScrollView>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 2: REVENUE TRENDS (LEDGER)
             ======================================================== */}
          {activeTab === 'revenue' && (`,
  `                  </View>
                </ScrollView>
              </View>
              </>
            )}

          {/* ========================================================
              TAB CONTENT 2: REVENUE TRENDS (LEDGER)
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'revenue') && (`
);

content = content.replace(
  `                  </View>
                </View>
              </ScrollView>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 3: GST COMPLIANCE
             ======================================================== */}
          {activeTab === 'gst' && (`,
  `                  </View>
                </View>
              </ScrollView>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 3: GST COMPLIANCE
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'gst') && (`
);

content = content.replace(
  `                  </View>
                </ScrollView>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 4: PACKAGES & SERVICES
             ======================================================== */}
          {activeTab === 'packages' && (`,
  `                  </View>
                </ScrollView>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 4: PACKAGES & SERVICES
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'packages') && (`
);

content = content.replace(
  `                  )}
                </View>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 5: PATRONS (CUSTOMERS)
             ======================================================== */}
          {activeTab === 'customers' && (`,
  `                  )}
                </View>
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 5: PATRONS (CUSTOMERS)
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'customers') && (`
);

content = content.replace(
  `                  )}
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 6: SUBSCRIPTIONS
             ======================================================== */}
          {activeTab === 'subscriptions' && (`,
  `                  )}
              </View>
            </View>
          )}

          {/* ========================================================
              TAB CONTENT 6: SUBSCRIPTIONS
             ======================================================== */}
          {(activeTab === 'all' || activeTab === 'subscriptions') && (`
);

content = content.replace(
  `                    )}
                  </View>
                </View>
              </ScrollView>
            </View>
          )}

        </View>`,
  `                    )}
                  </View>
                </View>
              </ScrollView>
            </View>
          )}
          </View>

        </View>`
);

fs.writeFileSync('c:/car wash mobile app/app/(vendor)/reports.tsx', content);
console.log('DONE');
